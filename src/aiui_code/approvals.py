"""Per-agent approval backend and unified Inbox with repo-untrusted permission storage."""

from __future__ import annotations

import asyncio
import hashlib
import uuid
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from aiui_code.events import RunEventBus


def user_permissions_dir(project_dir: Path | str) -> Path:
    """Resolve per-project permissions strictly outside the repo under ~/.praisonai/permissions."""
    try:
        from praisonai_code.cli.approval_backend import user_permissions_dir as _upstream

        return Path(_upstream(str(project_dir)))
    except Exception:
        resolved = str(Path(project_dir).expanduser().resolve(strict=False))
        digest = hashlib.sha256(resolved.encode("utf-8")).hexdigest()[:16]
        return Path.home() / ".praisonai" / "permissions" / "projects" / digest


@dataclass
class PendingApproval:
    id: str
    run_id: str
    workspace_id: str
    tool_name: str
    arguments: dict[str, Any]
    risk_level: str
    diff_preview: str
    created_at: str
    status: str = "pending"
    decision: str = ""
    feedback: str = ""

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


class ApprovalInbox:
    """Tracks pending & resolved approvals across all concurrent runs."""

    def __init__(self, event_bus: RunEventBus) -> None:
        self._events = event_bus
        self._records: dict[str, PendingApproval] = {}
        self._futures: dict[str, asyncio.Future[dict[str, Any]]] = {}
        # Session-scoped narrow allow rules per workspace: (workspace_id, tool_name, scope_pattern)
        self._always_allow: set[tuple[str, str, str]] = set()

    def list(self, *, status: str | None = None) -> list[dict[str, Any]]:
        items = list(self._records.values())
        if status:
            items = [item for item in items if item.status == status]
        items.sort(key=lambda r: r.created_at, reverse=True)
        return [item.to_dict() for item in items]

    def get(self, approval_id: str) -> PendingApproval | None:
        return self._records.get(approval_id)

    async def request(
        self,
        *,
        run_id: str,
        workspace_id: str,
        project_dir: Path | str,
        tool_name: str,
        arguments: dict[str, Any],
        risk_level: str = "medium",
        diff_preview: str = "",
        timeout: float = 300.0,
    ) -> dict[str, Any]:
        pattern = str(arguments.get("command") or arguments.get("path") or tool_name)[:120]
        if risk_level != "critical" and (workspace_id, tool_name, pattern) in self._always_allow:
            return {"approved": True, "scope": "always", "reason": "Matched narrow allow rule"}

        approval_id = f"apr_{uuid.uuid4().hex[:10]}"
        rec = PendingApproval(
            id=approval_id,
            run_id=run_id,
            workspace_id=workspace_id,
            tool_name=tool_name,
            arguments=dict(arguments),
            risk_level=risk_level,
            diff_preview=diff_preview,
            created_at=datetime.now(timezone.utc).isoformat(),
        )
        loop = asyncio.get_running_loop()
        fut: asyncio.Future[dict[str, Any]] = loop.create_future()
        self._records[approval_id] = rec
        self._futures[approval_id] = fut

        self._events.publish(run_id, "approval.requested", rec.to_dict())
        try:
            return await asyncio.wait_for(fut, timeout=timeout)
        except asyncio.TimeoutError:
            rec.status = "expired"
            rec.decision = "deny"
            self._futures.pop(approval_id, None)
            self._events.publish(run_id, "approval.resolved", rec.to_dict())
            return {"approved": False, "scope": "once", "reason": "Approval timed out"}

    def resolve(
        self,
        approval_id: str,
        *,
        approved: bool,
        scope: str = "once",
        feedback: str = "",
        project_dir: Path | str | None = None,
    ) -> PendingApproval:
        rec = self._records.get(approval_id)
        if rec is None:
            raise KeyError(f"Unknown approval: {approval_id!r}")
        if rec.status != "pending":
            return rec

        rec.status = "approved" if approved else "denied"
        rec.decision = "always" if (approved and scope == "always") else ("once" if approved else "deny")
        rec.feedback = feedback.strip()

        if approved and scope == "always" and rec.risk_level != "critical":
            pattern = str(rec.arguments.get("command") or rec.arguments.get("path") or rec.tool_name)[:120]
            self._always_allow.add((rec.workspace_id, rec.tool_name, pattern))
            if project_dir is not None:
                self._persist_permission(project_dir, rec.tool_name, pattern)

        fut = self._futures.pop(approval_id, None)
        if fut is not None and not fut.done():
            fut.set_result(
                {
                    "approved": approved,
                    "scope": scope,
                    "feedback": rec.feedback,
                    "reason": rec.feedback or ("Approved in web Inbox" if approved else "Denied in web Inbox"),
                }
            )
        self._events.publish(rec.run_id, "approval.resolved", rec.to_dict())
        return rec

    @staticmethod
    def _persist_permission(project_dir: Path | str, tool_name: str, pattern: str) -> None:
        """Persist narrow allow rule outside the repo via PermissionManager when installed."""
        try:
            from praisonaiagents.permissions import PermissionManager

            storage = user_permissions_dir(project_dir)
            storage.mkdir(parents=True, exist_ok=True)
            pm = PermissionManager(storage_dir=str(storage))
            if hasattr(pm, "allow"):
                pm.allow(tool_name, pattern)
        except Exception:
            pass

    def cancel_for_run(self, run_id: str) -> None:
        for apr_id, rec in list(self._records.items()):
            if rec.run_id == run_id and rec.status == "pending":
                rec.status = "cancelled"
                rec.decision = "deny"
                fut = self._futures.pop(apr_id, None)
                if fut is not None and not fut.done():
                    fut.set_result({"approved": False, "scope": "once", "reason": "Run cancelled"})


class WebApprovalBackend:
    """Adapter compatible with praisonaiagents.approval.ApprovalRegistry.set_backend()."""

    def __init__(
        self,
        inbox: ApprovalInbox,
        *,
        run_id: str,
        workspace_id: str,
        project_dir: Path | str,
        loop: asyncio.AbstractEventLoop | None = None,
    ) -> None:
        self._inbox = inbox
        self._run_id = run_id
        self._workspace_id = workspace_id
        self._project_dir = project_dir
        self._loop = loop

    async def request_approval(self, request: Any) -> Any:
        result = await self._inbox.request(
            run_id=self._run_id,
            workspace_id=self._workspace_id,
            project_dir=self._project_dir,
            tool_name=str(getattr(request, "tool_name", "tool")),
            arguments=dict(getattr(request, "arguments", {}) or {}),
            risk_level=str(getattr(request, "risk_level", "medium")),
            diff_preview=str((getattr(request, "context", {}) or {}).get("diff_preview", "")),
        )
        try:
            from praisonaiagents.approval import ApprovalDecision

            return ApprovalDecision(
                approved=bool(result["approved"]),
                reason=str(result.get("reason", "")),
                scope=str(result.get("scope", "once")),
                feedback=result.get("feedback") or None,
            )
        except Exception:
            return result

    def request_approval_sync(self, request: Any, timeout: float | None = None) -> Any:
        if self._loop is None:
            raise RuntimeError("WebApprovalBackend sync approval requires a running event loop")
        fut = asyncio.run_coroutine_threadsafe(self.request_approval(request), self._loop)
        return fut.result(timeout=timeout or 300.0)
