"""Concurrent multi-engine coding runner (PraisonAI, Claude Code, Codex, Gemini, Grok)."""

from __future__ import annotations

import asyncio
import re
import shutil
import uuid
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Protocol

from aiui_code.approvals import ApprovalInbox, WebApprovalBackend
from aiui_code.checkpoints import CheckpointBridge
from aiui_code.events import RunEventBus
from aiui_code.git_diff import GitDiffService
from aiui_code.workspaces import WorkspaceRegistry
from aiui_code.worktrees import WorktreeService


@dataclass
class QueuedMessage:
    id: str
    text: str
    line_comments: list[dict[str, Any]] = field(default_factory=list)
    mode: str | None = None
    sender: str = "user"
    created_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass
class SubagentRecord:
    id: str
    run_id: str
    name: str
    task: str
    mode: str
    background: bool
    status: str
    created_at: str
    updated_at: str
    completed_at: str = ""
    output: str = ""
    error: str = ""
    messages: list[dict[str, Any]] = field(default_factory=list)

    def to_dict(self, *, include_messages: bool = True) -> dict[str, Any]:
        d = asdict(self)
        d["message_count"] = len(self.messages)
        if not include_messages:
            d.pop("messages", None)
        return d


@dataclass
class RunRecord:
    id: str
    workspace_id: str
    workspace_name: str
    workspace_path: str
    cwd: str
    engine: str
    model: str
    mode: str
    branch: str
    worktree_slug: str
    is_worktree: bool
    title: str
    status: str
    created_at: str
    updated_at: str
    additions: int = 0
    deletions: int = 0
    changed_files: int = 0
    session_id: str = ""
    error: str = ""
    subagent_mode: str = "background"
    active_subagents: int = 0
    total_subagents: int = 0
    busy_mode: str = "steer"
    queued_count: int = 0
    is_pinned: bool = False
    archived: bool = False
    preview: str = ""
    last_event_seq: int = 0
    last_read_seq: int = 0
    auto_synthesize: bool = True
    memory_snapshot: str | None = None
    steering_queue: list[str] = field(default_factory=list)
    queued_messages: list[QueuedMessage] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        d = asdict(self)
        d.pop("memory_snapshot", None)
        d.pop("steering_queue", None)
        d.pop("queued_messages", None)
        d["unread"] = bool(self.last_event_seq > self.last_read_seq and self.last_event_seq > 0)
        return d


class RunnerBackendProtocol(Protocol):
    """Pluggable runner protocol so local or remote/Docker runners share one API."""

    async def start_run(self, **kwargs: Any) -> RunRecord: ...
    async def send_message(self, run_id: str, text: str, *, line_comments: list[dict[str, Any]] | None = None) -> RunRecord: ...
    async def steer(self, run_id: str, instruction: str) -> dict[str, Any]: ...
    async def interrupt(self, run_id: str) -> dict[str, Any]: ...
    async def shutdown(self) -> None: ...


def probe_engines() -> list[dict[str, Any]]:
    """Return available coding engines without blocking or importing heavy LLM SDKs."""
    engines: list[dict[str, Any]] = []
    has_praisonai = False
    try:
        import importlib.util

        has_praisonai = importlib.util.find_spec("praisonaiagents") is not None
    except Exception:
        has_praisonai = False

    engines.append(
        {
            "id": "praisonai",
            "label": "PraisonAI Agent (100+ LLMs / Ollama)",
            "available": has_praisonai,
            "kind": "native",
        }
    )

    cli_probes = [
        ("claude-code", "Claude Code CLI", "claude"),
        ("codex-cli", "OpenAI Codex CLI", "codex"),
        ("gemini-cli", "Gemini CLI", "gemini"),
        ("grok-cli", "Grok CLI", "grok"),
    ]
    for engine_id, label, binary in cli_probes:
        engines.append(
            {
                "id": engine_id,
                "label": label,
                "available": shutil.which(binary) is not None,
                "kind": "cli",
            }
        )

    return engines


def format_line_comments_prompt(text: str, line_comments: list[dict[str, Any]] | None) -> str:
    """Format inline diff review comments into a structured instruction for the agent."""
    base = (text or "").strip()
    if not line_comments:
        return base
    lines = ["Please address these inline diff review comments:"]
    for c in line_comments:
        fpath = str(c.get("path") or "").strip()
        lineno = c.get("line")
        side = str(c.get("side") or "new")
        body = str(c.get("body") or "").strip()
        if not body:
            continue
        loc = f"{fpath}:{lineno} ({side})" if fpath and lineno else (fpath or "general")
        lines.append(f"- `{loc}`: {body}")
    if base:
        lines.append("")
        lines.append(f"Additional instructions: {base}")
    return "\n".join(lines)


_ANSI_RE = re.compile(r"\x1b(?:\][^\x07\x1b]*(?:\x07|\x1b\\)|\[[0-?]*[ -/]*[@-~]|[@-Z\\-_])")


def _strip_ansi(text: str) -> str:
    return _ANSI_RE.sub("", text or "")


def _prompt_slug(prompt: str, run_id: str) -> str:
    """Build a short human-readable worktree slug like `list-files-a1b2`."""
    words = re.findall(r"[a-zA-Z0-9]+", (prompt or "").lower())
    stem = "-".join(words[:3])[:24].strip("-") or "task"
    return f"{stem}-{run_id[-4:]}"


class LocalCodeRunner:
    """Runs concurrent coding agents locally across workspaces and isolated git worktrees."""

    def __init__(
        self,
        *,
        workspaces: WorkspaceRegistry,
        worktrees: WorktreeService,
        diffs: GitDiffService,
        checkpoints: CheckpointBridge,
        events: RunEventBus,
        approvals: ApprovalInbox,
        persistence: Any = None,
        memory: Any = None,
    ) -> None:
        self.workspaces = workspaces
        self.worktrees = worktrees
        self.diffs = diffs
        self.checkpoints = checkpoints
        self.events = events
        self.approvals = approvals
        self.persistence = persistence
        self.memory = memory
        self._runs: dict[str, RunRecord] = {}
        self._tasks: dict[str, asyncio.Task[Any]] = {}
        self._cancel_flags: dict[str, asyncio.Event] = {}
        self._subagents: dict[str, dict[str, SubagentRecord]] = {}
        self._subagent_tasks: dict[str, asyncio.Task[Any]] = {}
        self._subagent_locks: dict[str, asyncio.Lock] = {}
        self._active_subagent_agents: dict[str, Any] = {}
        self._subagent_interrupt_controllers: dict[str, Any] = {}
        self._subagent_steering_queues: dict[str, list[str]] = {}
        self._wakeup_counts: dict[str, int] = {}
        self._active_agents: dict[str, Any] = {}
        self._interrupt_controllers: dict[str, Any] = {}
        self._chdir_lock = asyncio.Lock()
        self._restore_persisted()

    def _restore_persisted(self) -> None:
        """Rehydrate persisted runs, sub-agents, follow-up queues, read receipts & events on boot."""
        if self.persistence is None:
            return
        now = datetime.now(timezone.utc).isoformat()
        for raw in self.persistence.load_runs():
            try:
                run_id = str(raw["id"])
                status = str(raw.get("status") or "completed")
                error = str(raw.get("error") or "")
                reconciled = False
                if status == "running":
                    status = "interrupted"
                    error = error or "Server restarted while task was running"
                    reconciled = True
                events = self.persistence.load_events(run_id)
                max_seq = self.events.restore_history(run_id, events)
                last_read = self.persistence.load_read_seq(run_id)
                raw_queue = self.persistence.load_queue(run_id)
                queued_objs = [
                    QueuedMessage(
                        id=str(q.get("id") or f"q_{uuid.uuid4().hex[:8]}"),
                        text=str(q.get("text") or ""),
                        line_comments=list(q.get("line_comments") or []),
                        mode=q.get("mode"),
                        sender=str(q.get("sender") or "user"),
                        created_at=str(q.get("created_at") or now),
                    )
                    for q in raw_queue
                    if isinstance(q, dict) and q.get("text")
                ]
                rec = RunRecord(
                    id=run_id,
                    workspace_id=str(raw.get("workspace_id") or ""),
                    workspace_name=str(raw.get("workspace_name") or ""),
                    workspace_path=str(raw.get("workspace_path") or ""),
                    cwd=str(raw.get("cwd") or raw.get("workspace_path") or ""),
                    engine=str(raw.get("engine") or "praisonai"),
                    model=str(raw.get("model") or ""),
                    mode=str(raw.get("mode") or "safe"),
                    branch=str(raw.get("branch") or ""),
                    worktree_slug=str(raw.get("worktree_slug") or ""),
                    is_worktree=bool(raw.get("is_worktree", False)),
                    title=str(raw.get("title") or run_id),
                    status=status,
                    created_at=str(raw.get("created_at") or now),
                    updated_at=str(raw.get("updated_at") or now),
                    additions=int(raw.get("additions") or 0),
                    deletions=int(raw.get("deletions") or 0),
                    changed_files=int(raw.get("changed_files") or 0),
                    session_id=str(raw.get("session_id") or ""),
                    error=error,
                    subagent_mode=str(raw.get("subagent_mode") or "background"),
                    busy_mode=str(raw.get("busy_mode") or "steer"),
                    queued_count=len(queued_objs),
                    is_pinned=bool(raw.get("is_pinned", False)),
                    archived=bool(raw.get("archived", False)),
                    preview=str(raw.get("preview") or ""),
                    last_event_seq=int(raw.get("last_event_seq") or 0) or max_seq,
                    last_read_seq=max(int(raw.get("last_read_seq") or 0), last_read),
                    auto_synthesize=bool(raw.get("auto_synthesize", True)),
                    queued_messages=queued_objs,
                )
                self._runs[run_id] = rec
                self._cancel_flags[run_id] = asyncio.Event()
                subs_map: dict[str, SubagentRecord] = {}
                for sraw in self.persistence.load_subagents(run_id):
                    if not isinstance(sraw, dict) or not sraw.get("id"):
                        continue
                    s_status = str(sraw.get("status") or "completed")
                    if s_status == "running":
                        s_status = "interrupted"
                    sub = SubagentRecord(
                        id=str(sraw["id"]),
                        run_id=run_id,
                        name=str(sraw.get("name") or "subagent"),
                        task=str(sraw.get("task") or ""),
                        mode=str(sraw.get("mode") or "background"),
                        background=bool(sraw.get("background", True)),
                        status=s_status,
                        created_at=str(sraw.get("created_at") or now),
                        updated_at=str(sraw.get("updated_at") or now),
                        completed_at=str(sraw.get("completed_at") or ""),
                        output=str(sraw.get("output") or ""),
                        error=str(sraw.get("error") or ""),
                        messages=list(sraw.get("messages") or []),
                    )
                    subs_map[sub.id] = sub
                self._subagents[run_id] = subs_map
                self._sync_subagent_counts(rec)
                if reconciled:
                    self._persist_run(rec)
            except Exception:
                continue

    def _persist_run(self, rec: RunRecord, *, extra_search_text: str = "") -> None:
        if self.persistence is None:
            return
        try:
            self.persistence.save_run(rec.to_dict(), extra_search_text=extra_search_text)
        except Exception:
            pass

    def _persist_subagents(self, rec: RunRecord) -> None:
        if self.persistence is None:
            return
        try:
            items = [s.to_dict(include_messages=True) for s in self._subagents.get(rec.id, {}).values()]
            self.persistence.save_subagents(rec.id, items)
            self.persistence.save_run(rec.to_dict())
        except Exception:
            pass

    def _persist_queue(self, rec: RunRecord) -> None:
        if self.persistence is None:
            return
        try:
            self.persistence.save_queue(rec.id, [q.to_dict() for q in rec.queued_messages])
            self.persistence.save_run(rec.to_dict())
        except Exception:
            pass

    def _mark_event_seq(self, rec: RunRecord, ev: dict[str, Any]) -> None:
        seq = int(ev.get("seq") or 0)
        if seq > rec.last_event_seq:
            rec.last_event_seq = seq

    def list_runs(self, *, workspace_id: str | None = None, include_archived: bool = False) -> list[dict[str, Any]]:
        items = list(self._runs.values())
        if workspace_id:
            items = [r for r in items if r.workspace_id == workspace_id]
        if not include_archived:
            items = [r for r in items if not r.archived]
        items.sort(key=lambda r: (r.is_pinned, r.updated_at), reverse=True)
        return [r.to_dict() for r in items]

    def search_runs(self, query: str, *, include_archived: bool = False, limit: int = 20) -> list[dict[str, Any]]:
        clean = (query or "").strip()
        if not clean:
            return self.list_runs(include_archived=include_archived)[:limit]
        if self.persistence is not None:
            raw_hits = self.persistence.search_runs(clean, limit=limit * 2)
            out: list[dict[str, Any]] = []
            seen: set[str] = set()
            for item in raw_hits:
                rid = str(item.get("id") or "")
                if not rid or rid in seen:
                    continue
                live = self._runs.get(rid)
                if live is None:
                    continue
                if not include_archived and live.archived:
                    continue
                seen.add(rid)
                out.append(live.to_dict())
                if len(out) >= limit:
                    break
            return out
        low = clean.lower()
        return [
            r.to_dict()
            for r in self._runs.values()
            if (include_archived or not r.archived)
            and (low in r.title.lower() or low in r.preview.lower() or low in r.workspace_name.lower() or low in r.branch.lower())
        ][:limit]

    def mark_read(self, run_id: str, *, seq: int | None = None) -> RunRecord:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        target = rec.last_event_seq if seq is None else int(seq)
        if target > rec.last_read_seq:
            rec.last_read_seq = target
        if self.persistence is not None:
            try:
                self.persistence.save_read_seq(run_id, rec.last_read_seq)
            except Exception:
                pass
        self._persist_run(rec)
        return rec

    def update_run(
        self,
        run_id: str,
        *,
        is_pinned: bool | None = None,
        archived: bool | None = None,
        title: str | None = None,
        auto_synthesize: bool | None = None,
    ) -> RunRecord:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        if is_pinned is not None:
            rec.is_pinned = bool(is_pinned)
        if archived is not None:
            rec.archived = bool(archived)
        if title is not None and title.strip():
            rec.title = title.strip()[:80]
            rec.updated_at = datetime.now(timezone.utc).isoformat()
        if auto_synthesize is not None:
            rec.auto_synthesize = bool(auto_synthesize)
        self._persist_run(rec)
        self.events.publish(run_id, "run.updated", rec.to_dict())
        return rec

    def get_run(self, run_id: str) -> RunRecord | None:
        return self._runs.get(run_id)

    async def start_run(
        self,
        *,
        workspace_id: str,
        prompt: str,
        engine: str = "praisonai",
        model: str = "",
        mode: str = "safe",
        subagent_mode: str = "background",
        busy_mode: str = "steer",
        use_worktree: bool = True,
        title: str = "",
    ) -> RunRecord:
        ws = self.workspaces.get(workspace_id)
        if ws is None:
            raise KeyError(f"Unknown workspace: {workspace_id!r}")
        clean_prompt = (prompt or "").strip()
        if not clean_prompt:
            raise ValueError("Prompt must not be empty")
        if mode not in {"safe", "plan", "auto"}:
            raise ValueError(f"Unsupported mode: {mode!r}")
        clean_sub_mode = (subagent_mode or "background").strip().lower()
        if clean_sub_mode not in {"background", "foreground"}:
            raise ValueError(f"Unsupported subagent_mode: {subagent_mode!r}")
        clean_busy_mode = (busy_mode or "steer").strip().lower()
        if clean_busy_mode not in {"steer", "queue"}:
            raise ValueError(f"Unsupported busy_mode: {busy_mode!r}")

        run_id = f"run_{uuid.uuid4().hex[:10]}"
        wt_slug = _prompt_slug(clean_prompt, run_id)
        cwd = ws.path
        branch = ws.branch
        is_worktree = False

        if use_worktree and ws.is_git:
            wt = await self.worktrees.create(ws.path, wt_slug)
            cwd = wt.path
            branch = wt.branch
            is_worktree = wt.is_worktree

        now = datetime.now(timezone.utc).isoformat()
        rec = RunRecord(
            id=run_id,
            workspace_id=ws.id,
            workspace_name=ws.name,
            workspace_path=ws.path,
            cwd=cwd,
            engine=engine or "praisonai",
            model=model.strip(),
            mode=mode,
            branch=branch,
            worktree_slug=wt_slug if is_worktree else "",
            is_worktree=is_worktree,
            title=(title.strip() or clean_prompt.splitlines()[0][:64]),
            status="running",
            created_at=now,
            updated_at=now,
            session_id=f"sess_{run_id[-8:]}",
            subagent_mode=clean_sub_mode,
            busy_mode=clean_busy_mode,
        )
        self._runs[run_id] = rec
        self._subagents[run_id] = {}
        self._cancel_flags[run_id] = asyncio.Event()

        ev1 = self.events.publish(run_id, "run.started", rec.to_dict())
        ev2 = self.events.publish(run_id, "message.user", {"text": clean_prompt})
        self._mark_event_seq(rec, ev1)
        self._mark_event_seq(rec, ev2)
        rec.last_read_seq = rec.last_event_seq
        rec.preview = clean_prompt[:180]
        self._persist_run(rec, extra_search_text=clean_prompt)
        self._launch_turn(rec, clean_prompt)
        return rec

    async def send_message(
        self,
        run_id: str,
        text: str,
        *,
        line_comments: list[dict[str, Any]] | None = None,
        mode: str | None = None,
        delivery: str = "auto",
        sender: str = "user",
    ) -> RunRecord:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        if mode is not None and mode not in {"safe", "plan", "auto"}:
            raise ValueError(f"Unsupported mode: {mode!r}")
        clean_delivery = (delivery or "auto").strip().lower()
        if clean_delivery not in {"auto", "steer", "queue"}:
            raise ValueError(f"Unsupported delivery: {delivery!r}")
        prompt = format_line_comments_prompt(text, line_comments)
        if not prompt:
            raise ValueError("Message text or inline comments required")

        # If a turn is currently running, follow the requested or configured busy policy:
        #   - "steer": inject guidance live into the active agent turn
        #   - "queue": wait for the current task to complete, then run FIFO
        active = self._tasks.get(run_id)
        if active is not None and not active.done():
            effective = rec.busy_mode if clean_delivery == "auto" else clean_delivery
            if effective == "queue":
                await self.queue_message(
                    run_id,
                    text,
                    line_comments=line_comments,
                    mode=mode,
                    sender=sender,
                )
            else:
                if mode is not None:
                    rec.mode = mode
                await self.steer(run_id, prompt, sender=sender)
                self._forward_to_running_subagents(rec, prompt, sender=sender)
            return rec

        if mode is not None:
            rec.mode = mode
        rec.status = "running"
        rec.error = ""
        rec.updated_at = datetime.now(timezone.utc).isoformat()
        self._cancel_flags[run_id] = asyncio.Event()
        self.events.publish(
            run_id,
            "message.user",
            {"text": prompt, "line_comments": line_comments or []},
        )
        # Automatically forward new user info to any sub-agents still running in the background.
        self._forward_to_running_subagents(rec, prompt, sender=sender)
        self._launch_turn(rec, prompt)
        return rec

    def _forward_to_running_subagents(self, rec: RunRecord, text: str, *, sender: str = "user") -> int:
        """Automatically pass new user guidance to any sub-agents still running in the background."""
        subs = [s for s in self._subagents.get(rec.id, {}).values() if s.status == "running"]
        if not subs:
            return 0
        now = datetime.now(timezone.utc).isoformat()
        forwarded_ids: list[str] = []
        forwarded_names: list[str] = []
        live_count = 0
        for sub in subs:
            sub.messages.append(
                {"role": "user", "content": text, "sender": f"{sender}:auto-forward", "timestamp": now}
            )
            sub.updated_at = now
            live_agent = self._active_subagent_agents.get(sub.id)
            injected_live = False
            if live_agent is not None and callable(getattr(live_agent, "steer", None)):
                try:
                    sid = live_agent.steer(text, priority=10)
                    injected_live = bool(sid)
                except Exception:
                    injected_live = False
            if injected_live:
                live_count += 1
            else:
                self._subagent_steering_queues.setdefault(sub.id, []).append(text)
            forwarded_ids.append(sub.id)
            forwarded_names.append(sub.name)

        self.events.publish(
            rec.id,
            "subagent.steered",
            {
                "forwarded_count": len(forwarded_ids),
                "injected_live_count": live_count,
                "subagent_ids": forwarded_ids,
                "names": forwarded_names,
                "text": text,
                "sender": sender,
            },
        )
        return len(forwarded_ids)

    def _publish_queue(self, rec: RunRecord) -> None:
        rec.queued_count = len(rec.queued_messages)
        rec.updated_at = datetime.now(timezone.utc).isoformat()
        self._persist_queue(rec)
        self.events.publish(
            rec.id,
            "queue.updated",
            {
                "busy_mode": rec.busy_mode,
                "queued_count": rec.queued_count,
                "queued": [q.to_dict() for q in rec.queued_messages],
            },
        )

    def list_queue(self, run_id: str) -> dict[str, Any]:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        return {
            "run_id": run_id,
            "busy_mode": rec.busy_mode,
            "queued_count": len(rec.queued_messages),
            "queued": [q.to_dict() for q in rec.queued_messages],
        }

    def set_busy_mode(self, run_id: str, busy_mode: str) -> RunRecord:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        clean = (busy_mode or "").strip().lower()
        if clean not in {"steer", "queue"}:
            raise ValueError(f"Unsupported busy_mode: {busy_mode!r}")
        rec.busy_mode = clean
        self._publish_queue(rec)
        return rec

    async def queue_message(
        self,
        run_id: str,
        text: str,
        *,
        line_comments: list[dict[str, Any]] | None = None,
        mode: str | None = None,
        sender: str = "user",
    ) -> QueuedMessage:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        if mode is not None and mode not in {"safe", "plan", "auto"}:
            raise ValueError(f"Unsupported mode: {mode!r}")
        prompt = format_line_comments_prompt(text, line_comments)
        if not prompt:
            raise ValueError("Queued message must not be empty")
        item = QueuedMessage(
            id=f"q_{uuid.uuid4().hex[:8]}",
            text=prompt,
            line_comments=list(line_comments or []),
            mode=mode,
            sender=(sender or "user").strip() or "user",
        )
        rec.queued_messages.append(item)
        self._publish_queue(rec)

        # If the agent is currently idle, start draining immediately.
        active = self._tasks.get(run_id)
        if active is None or active.done():
            self._drain_next_queued(rec)
        return item

    def remove_queued_message(self, run_id: str, item_id: str) -> bool:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        for idx, item in enumerate(rec.queued_messages):
            if item.id == item_id:
                rec.queued_messages.pop(idx)
                self._publish_queue(rec)
                return True
        return False

    async def promote_queued_message(self, run_id: str, item_id: str) -> dict[str, Any]:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        found: QueuedMessage | None = None
        for idx, item in enumerate(rec.queued_messages):
            if item.id == item_id:
                found = rec.queued_messages.pop(idx)
                break
        if found is None:
            raise KeyError(f"Unknown queued message: {item_id!r}")
        self._publish_queue(rec)
        active = self._tasks.get(run_id)
        if active is not None and not active.done():
            res = await self.steer(run_id, found.text, sender=found.sender)
            res["promoted_from"] = found.id
            return res
        await self.send_message(run_id, found.text, mode=found.mode, sender=found.sender)
        return {"steered": True, "run_id": run_id, "promoted_from": found.id, "injected_live": False}

    def _drain_next_queued(self, rec: RunRecord) -> bool:
        if not rec.queued_messages:
            return False
        nxt = rec.queued_messages.pop(0)
        if nxt.mode is not None:
            rec.mode = nxt.mode
        self._publish_queue(rec)
        rec.status = "running"
        rec.error = ""
        rec.updated_at = datetime.now(timezone.utc).isoformat()
        self._cancel_flags[rec.id] = asyncio.Event()
        self.events.publish(
            rec.id,
            "message.user",
            {
                "text": nxt.text,
                "line_comments": nxt.line_comments,
                "from_queue": True,
                "queue_id": nxt.id,
            },
        )
        self._launch_turn(rec, nxt.text)
        return True

    async def steer(self, run_id: str, instruction: str, *, sender: str = "user") -> dict[str, Any]:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        msg = (instruction or "").strip()
        if not msg:
            raise ValueError("Steering instruction must not be empty")
        injected_live = False
        agent = self._active_agents.get(run_id)
        if agent is not None and hasattr(agent, "steer"):
            try:
                agent.steer(msg)
                injected_live = True
            except Exception:
                injected_live = False
        if not injected_live:
            rec.steering_queue.append(msg)
        rec.updated_at = datetime.now(timezone.utc).isoformat()
        self.events.publish(
            run_id,
            "run.steered",
            {"instruction": msg, "sender": sender, "injected_live": injected_live},
        )
        return {
            "steered": True,
            "run_id": run_id,
            "injected_live": injected_live,
            "queued": len(rec.steering_queue),
        }

    async def interrupt(self, run_id: str) -> dict[str, Any]:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        flag = self._cancel_flags.get(run_id)
        if flag:
            flag.set()
        ic = self._interrupt_controllers.get(run_id)
        if ic is not None and hasattr(ic, "request"):
            try:
                ic.request("user_cancel")
            except Exception:
                pass
        self.approvals.cancel_for_run(run_id)
        task = self._tasks.get(run_id)
        was_running = task is not None and not task.done()
        if was_running:
            task.cancel()
        if rec.status != "interrupted":
            rec.status = "interrupted"
            rec.updated_at = datetime.now(timezone.utc).isoformat()
            self.events.publish(run_id, "run.interrupted", rec.to_dict())
        return {"interrupted": True, "run_id": run_id}

    async def delete_run(self, run_id: str) -> bool:
        """Stop (if running) and remove a run record from memory."""
        rec = self._runs.get(run_id)
        if rec is None:
            return False
        task = self._tasks.pop(run_id, None)
        flag = self._cancel_flags.pop(run_id, None)
        if flag:
            flag.set()
        self.approvals.cancel_for_run(run_id)
        if task is not None and not task.done():
            task.cancel()
        self._runs.pop(run_id, None)
        for sub_id in list(self._subagents.pop(run_id, {})):
            st = self._subagent_tasks.pop(sub_id, None)
            if st is not None and not st.done():
                st.cancel()
        if self.persistence is not None:
            try:
                self.persistence.delete_run(run_id)
            except Exception:
                pass
        self.events.publish("_ui", "run.deleted", {"id": run_id})
        return True

    def _sync_subagent_counts(self, rec: RunRecord) -> None:
        subs = self._subagents.get(rec.id, {})
        rec.total_subagents = len(subs)
        rec.active_subagents = sum(1 for s in subs.values() if s.status == "running")
        rec.updated_at = datetime.now(timezone.utc).isoformat()

    def list_subagents(self, run_id: str) -> list[dict[str, Any]]:
        if run_id not in self._runs:
            raise KeyError(f"Unknown run: {run_id!r}")
        items = list(self._subagents.get(run_id, {}).values())
        items.sort(key=lambda s: s.created_at)
        return [s.to_dict(include_messages=True) for s in items]

    def get_subagent(self, run_id: str, sub_id: str) -> SubagentRecord | None:
        if run_id not in self._runs:
            raise KeyError(f"Unknown run: {run_id!r}")
        return self._subagents.get(run_id, {}).get(sub_id)

    def set_subagent_mode(self, run_id: str, subagent_mode: str) -> RunRecord:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        clean = (subagent_mode or "").strip().lower()
        if clean not in {"background", "foreground"}:
            raise ValueError(f"Unsupported subagent_mode: {subagent_mode!r}")
        rec.subagent_mode = clean
        rec.updated_at = datetime.now(timezone.utc).isoformat()
        self.events.publish(run_id, "subagent.mode_changed", {"subagent_mode": clean})
        return rec

    async def spawn_subagent(
        self,
        run_id: str,
        task: str,
        *,
        name: str = "subagent",
        background: bool | None = None,
        sender: str = "main",
    ) -> SubagentRecord:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        clean_task = (task or "").strip()
        if not clean_task:
            raise ValueError("Sub-agent task must not be empty")
        use_bg = (rec.subagent_mode == "background") if background is None else bool(background)
        sub_id = f"sub_{uuid.uuid4().hex[:8]}"
        now = datetime.now(timezone.utc).isoformat()
        sub = SubagentRecord(
            id=sub_id,
            run_id=run_id,
            name=(name or "subagent").strip()[:40] or "subagent",
            task=clean_task,
            mode="background" if use_bg else "foreground",
            background=use_bg,
            status="running",
            created_at=now,
            updated_at=now,
            messages=[{"role": "user", "content": clean_task, "sender": sender, "timestamp": now}],
        )
        self._subagents.setdefault(run_id, {})[sub_id] = sub
        self._sync_subagent_counts(rec)
        ev_start = self.events.publish(
            run_id,
            "subagent.started",
            {
                "subagent": sub.to_dict(include_messages=True),
                "active_subagents": rec.active_subagents,
                "total_subagents": rec.total_subagents,
            },
        )
        self._mark_event_seq(rec, ev_start)
        self._persist_subagents(rec)
        if use_bg:
            t = asyncio.create_task(self._execute_subagent_turn(rec, sub, clean_task), name=f"aiui-sub-{sub_id}")
            self._subagent_tasks[sub_id] = t
            t.add_done_callback(lambda _f, sid=sub_id: self._subagent_tasks.pop(sid, None))
            return sub
        await self._execute_subagent_turn(rec, sub, clean_task)
        return sub

    async def send_subagent_message(
        self,
        run_id: str,
        sub_id: str,
        text: str,
        *,
        sender: str = "user",
        background: bool | None = None,
    ) -> SubagentRecord:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        sub = self._subagents.get(run_id, {}).get(sub_id)
        if sub is None:
            raise KeyError(f"Unknown subagent: {sub_id!r}")
        clean = (text or "").strip()
        if not clean:
            raise ValueError("Sub-agent message must not be empty")
        now = datetime.now(timezone.utc).isoformat()
        sub.messages.append({"role": "user", "content": clean, "sender": sender, "timestamp": now})
        sub.status = "running"
        sub.error = ""
        sub.updated_at = now
        self._sync_subagent_counts(rec)
        self.events.publish(
            run_id,
            "subagent.message",
            {
                "subagent_id": sub_id,
                "name": sub.name,
                "sender": sender,
                "text": clean,
                "active_subagents": rec.active_subagents,
                "total_subagents": rec.total_subagents,
            },
        )
        use_bg = sub.background if background is None else bool(background)
        if use_bg:
            t = asyncio.create_task(self._execute_subagent_turn(rec, sub, clean), name=f"aiui-sub-{sub_id}-msg")
            self._subagent_tasks[sub_id] = t
            t.add_done_callback(lambda _f, sid=sub_id: self._subagent_tasks.pop(sid, None))
            return sub
        await self._execute_subagent_turn(rec, sub, clean)
        return sub

    async def cancel_subagent(self, run_id: str, sub_id: str) -> SubagentRecord:
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        sub = self._subagents.get(run_id, {}).get(sub_id)
        if sub is None:
            raise KeyError(f"Unknown subagent: {sub_id!r}")
        ic = self._subagent_interrupt_controllers.pop(sub_id, None)
        if ic is not None:
            try:
                ic.request_interrupt("cancelled by user")
            except Exception:
                pass
        self._subagent_steering_queues.pop(sub_id, None)
        t = self._subagent_tasks.pop(sub_id, None)
        if t is not None and not t.done():
            t.cancel()
        if sub.status == "running":
            now = datetime.now(timezone.utc).isoformat()
            sub.status = "cancelled"
            sub.updated_at = now
            sub.completed_at = now
            self._sync_subagent_counts(rec)
            self.events.publish(
                run_id,
                "subagent.cancelled",
                {
                    "subagent": sub.to_dict(include_messages=True),
                    "active_subagents": rec.active_subagents,
                    "total_subagents": rec.total_subagents,
                },
            )
        return sub

    async def _run_cli_backend_subagent(self, rec: RunRecord, sub: SubagentRecord, prompt: str) -> str:
        """Execute a sub-agent turn using the run's selected CLI engine (claude-code/codex/gemini/grok)."""
        import os

        from praisonai_code.cli_backends import registry as cbr

        backend = cbr.resolve_cli_backend(rec.engine)
        if backend is None:
            raise RuntimeError(f"CLI backend {rec.engine!r} is not registered")
        if rec.engine == "gemini-cli" and hasattr(backend, "config"):
            backend.config.env["GEMINI_CLI_TRUST_WORKSPACE"] = "true"

        chunks: list[str] = []
        kwargs: dict[str, Any] = {"cwd": str(rec.cwd)}
        if rec.model:
            kwargs["model"] = rec.model

        async def _consume() -> None:
            async for delta in backend.stream(prompt, **kwargs):
                delta_type = str(getattr(delta, "type", "") or getattr(delta, "kind", "text") or "text")
                content = str(getattr(delta, "content", "") or "")
                if not content:
                    meta = getattr(delta, "metadata", None)
                    if isinstance(meta, dict) and isinstance(meta.get("result"), str):
                        content = meta["result"]
                if delta_type == "error":
                    raise RuntimeError(_strip_ansi(content or f"{rec.engine} subagent error"))
                if not content:
                    continue
                if delta_type in {"result", "assistant"}:
                    if not chunks:
                        chunks.append(content)
                elif delta_type not in {"tool_call", "tool", "tool_use", "thinking"}:
                    chunks.append(content)

        if rec.engine == "claude-code":
            async with self._chdir_lock:
                prev_cwd = os.getcwd()
                os.chdir(rec.cwd)
                try:
                    await _consume()
                finally:
                    try:
                        os.chdir(prev_cwd)
                    except OSError:
                        pass
        else:
            await _consume()
        return "".join(chunks)

    async def _execute_subagent_turn(self, rec: RunRecord, sub: SubagentRecord, prompt: str) -> None:
        lock = self._subagent_locks.setdefault(sub.id, asyncio.Lock())
        loop = asyncio.get_running_loop()
        approval_backend = WebApprovalBackend(
            self.approvals,
            run_id=rec.id,
            workspace_id=rec.workspace_id,
            project_dir=rec.workspace_path,
            loop=loop,
        )
        async with lock:
            sub.status = "running"
            sub.error = ""
            sub.updated_at = datetime.now(timezone.utc).isoformat()
            self._sync_subagent_counts(rec)
            try:
                async def _run_one(turn_prompt: str) -> str:
                    if rec.engine == "mock":
                        delay = 0.05 if not sub.background else 0.25
                        if "[SLOW]" in turn_prompt:
                            delay = 1.5
                        await asyncio.sleep(delay)
                        return f"[subagent:{sub.name}] Completed in `{rec.workspace_name}`: {turn_prompt}"
                    if rec.engine in {"claude-code", "codex-cli", "gemini-cli", "grok-cli"}:
                        sub_prompt = (
                            f"You are sub-agent '{sub.name}' assisting on workspace {rec.workspace_name} "
                            f"(branch: {rec.branch or 'default'}, mode: {rec.mode}).\n\n{turn_prompt}"
                        )
                        return await self._run_cli_backend_subagent(rec, sub, sub_prompt)

                    tools = self._build_workspace_tools(rec, approval_backend, include_subagent_tools=False)
                    prior = [
                        f"{m['role']}: {m['content']}"
                        for m in sub.messages[:-1][-6:]
                        if m.get("content")
                    ]
                    full_prompt = (
                        f"Previous conversation:\n{chr(10).join(prior)}\n\nLatest instruction:\n{turn_prompt}"
                        if prior
                        else turn_prompt
                    )

                    def _invoke_sub() -> str:
                        from praisonaiagents import Agent

                        instructions = (
                            f"You are sub-agent '{sub.name}' assisting the main PraisonAI Code agent inside {rec.cwd}. "
                            f"Branch: {rec.branch or 'default'}. Mode: {rec.mode}. "
                            "Focus strictly on your delegated task using the workspace tools and return a concise, verified result."
                        )
                        kwargs: dict[str, Any] = {
                            "name": f"{rec.id}-{sub.name}",
                            "role": sub.name,
                            "goal": f"Complete delegated task accurately: {sub.task[:120]}",
                            "instructions": instructions,
                            "tools": tools,
                            "output": "silent",
                            "message_steering": True,
                        }
                        ic = None
                        try:
                            from praisonaiagents.agent.interrupt import InterruptController

                            ic = InterruptController()
                            kwargs["interrupt_controller"] = ic
                        except Exception:
                            ic = None
                        if rec.model:
                            kwargs["llm"] = rec.model
                        agent = Agent(**kwargs)
                        self._active_subagent_agents[sub.id] = agent
                        if ic is not None:
                            self._subagent_interrupt_controllers[sub.id] = ic
                        try:
                            return str(agent.start(full_prompt) or "")
                        finally:
                            self._active_subagent_agents.pop(sub.id, None)
                            self._subagent_interrupt_controllers.pop(sub.id, None)

                    return await asyncio.to_thread(_invoke_sub)

                reply = await _run_one(prompt)
                # Drain any updates forwarded while this sub-agent was running without live steering.
                q = self._subagent_steering_queues.get(sub.id)
                while q:
                    forwarded_msg = q.pop(0)
                    follow_reply = await _run_one(forwarded_msg)
                    reply = f"{reply}\n\n[Updated with forwarded guidance]: {follow_reply}" if rec.engine == "mock" else follow_reply

                now = datetime.now(timezone.utc).isoformat()
                sub.output = reply
                sub.messages.append({"role": "assistant", "content": reply, "sender": sub.name, "timestamp": now})
                sub.status = "completed"
                sub.updated_at = now
                sub.completed_at = now
                self._sync_subagent_counts(rec)
                await self._refresh_diff(rec)
                ev_done = self.events.publish(
                    rec.id,
                    "subagent.completed",
                    {
                        "subagent": sub.to_dict(include_messages=True),
                        "active_subagents": rec.active_subagents,
                        "total_subagents": rec.total_subagents,
                    },
                )
                self._mark_event_seq(rec, ev_done)
                self._persist_subagents(rec)
                self._schedule_manager_wakeup(rec, sub)
            except asyncio.CancelledError:
                now = datetime.now(timezone.utc).isoformat()
                sub.status = "cancelled"
                sub.updated_at = now
                sub.completed_at = now
                self._sync_subagent_counts(rec)
                ev_c = self.events.publish(
                    rec.id,
                    "subagent.cancelled",
                    {
                        "subagent": sub.to_dict(include_messages=True),
                        "active_subagents": rec.active_subagents,
                        "total_subagents": rec.total_subagents,
                    },
                )
                self._mark_event_seq(rec, ev_c)
                self._persist_subagents(rec)
                raise
            except Exception as exc:
                now = datetime.now(timezone.utc).isoformat()
                clean_err = _strip_ansi(str(exc)).strip() or type(exc).__name__
                sub.status = "failed"
                sub.error = clean_err
                sub.updated_at = now
                sub.completed_at = now
                self._sync_subagent_counts(rec)
                ev_f = self.events.publish(
                    rec.id,
                    "subagent.failed",
                    {
                        "subagent": sub.to_dict(include_messages=True),
                        "error": clean_err,
                        "active_subagents": rec.active_subagents,
                        "total_subagents": rec.total_subagents,
                    },
                )
                self._mark_event_seq(rec, ev_f)
                self._persist_subagents(rec)
                self._schedule_manager_wakeup(rec, sub)

    def _schedule_manager_wakeup(self, rec: RunRecord, sub: SubagentRecord) -> None:
        """Reactive Claude-Code-style ``task_notification`` wakeup when a background sub-agent finishes."""
        if not sub.background or not rec.auto_synthesize:
            return
        # Keep deterministic mock tests unchanged unless explicitly requested via [AUTO_WAKE].
        if rec.engine == "mock" and "[AUTO_WAKE]" not in sub.task and "[AUTO_WAKE]" not in rec.title:
            return
        count = self._wakeup_counts.get(rec.id, 0)
        if count >= 12:
            return
        self._wakeup_counts[rec.id] = count + 1
        summary = sub.output[:1200] if sub.status == "completed" else f"Error: {sub.error}"
        wakeup_prompt = (
            f"[task_notification] Background sub-agent '{sub.name}' ({sub.id}) {sub.status}.\n"
            f"Delegated task: {sub.task}\n"
            f"Result:\n{summary}\n\n"
            "Synthesize this result clearly for the user and take any required follow-up step without re-spawning the same sub-agent."
        )
        ev = self.events.publish(
            rec.id,
            "subagent.wakeup",
            {
                "origin": "task_notification",
                "subagent_id": sub.id,
                "name": sub.name,
                "status": sub.status,
            },
        )
        self._mark_event_seq(rec, ev)
        active = self._tasks.get(rec.id)
        if active is not None and not active.done():
            rec.queued_messages.append(QueuedMessage(id=f"q_{uuid.uuid4().hex[:8]}", text=wakeup_prompt, sender="task_notification"))
            self._publish_queue(rec)
            return
        rec.status = "running"
        rec.updated_at = datetime.now(timezone.utc).isoformat()
        self._cancel_flags[rec.id] = asyncio.Event()
        self._persist_run(rec)
        self._launch_turn(rec, wakeup_prompt)

    async def retry_run(self, run_id: str) -> RunRecord:
        """Retry a failed or interrupted run using its latest user prompt."""
        rec = self._runs.get(run_id)
        if rec is None:
            raise KeyError(f"Unknown run: {run_id!r}")
        history = self.events.history(run_id)
        last_prompt = ""
        for ev in reversed(history):
            if ev["type"] == "message.user":
                last_prompt = str(ev["payload"].get("text") or "").strip()
                if last_prompt:
                    break
        if not last_prompt:
            last_prompt = rec.title
        rec.status = "running"
        rec.error = ""
        rec.updated_at = datetime.now(timezone.utc).isoformat()
        self._cancel_flags[run_id] = asyncio.Event()
        self.events.publish(run_id, "run.retried", rec.to_dict())
        self._launch_turn(rec, last_prompt)
        return rec

    def _launch_turn(self, rec: RunRecord, prompt: str) -> None:
        task = asyncio.create_task(self._execute_turn(rec, prompt), name=f"aiui-code-{rec.id}")
        self._tasks[rec.id] = task

    async def _execute_turn(self, rec: RunRecord, prompt: str) -> None:
        cancel = self._cancel_flags[rec.id]
        agent_name = f"aiui-code-{rec.id}"
        loop = asyncio.get_running_loop()

        # Bind per-agent approval backend so concurrent runs never collide.
        approval_backend = WebApprovalBackend(
            self.approvals,
            run_id=rec.id,
            workspace_id=rec.workspace_id,
            project_dir=rec.workspace_path,
            loop=loop,
        )
        registry = None
        try:
            from praisonaiagents.approval import get_approval_registry

            registry = get_approval_registry()
            registry.set_backend(approval_backend, agent_name=agent_name)
        except Exception:
            registry = None

        try:
            cp = await self.checkpoints.save(rec.cwd, f"Before: {rec.title}")
            if cp.get("checkpoint_id"):
                self.events.publish(rec.id, "checkpoint.created", cp)

            if rec.engine == "mock":
                reply = await self._run_mock_engine(rec, prompt, cancel, approval_backend)
            elif rec.engine in {"claude-code", "codex-cli", "gemini-cli", "grok-cli"}:
                reply = await self._run_cli_backend(rec, prompt, cancel)
            else:
                reply = await self._run_praisonai_engine(rec, prompt, agent_name, cancel, approval_backend)

            if cancel.is_set():
                return

            # Drain any mid-flight steering messages cleanly using the run's actual engine.
            while rec.steering_queue and not cancel.is_set():
                steer_msg = rec.steering_queue.pop(0)
                self.events.publish(rec.id, "step.thinking", {"text": f"Applying steering: {steer_msg}"})
                if rec.engine == "mock":
                    reply += f"\n\n[Steered]: {steer_msg}"
                    self.events.publish(rec.id, "message.delta", {"text": f"\n\n[Steered]: {steer_msg}"})
                elif rec.engine in {"claude-code", "codex-cli", "gemini-cli", "grok-cli"}:
                    follow = await self._run_cli_backend(rec, steer_msg, cancel)
                    reply = follow
                else:
                    follow = await self._run_praisonai_engine(rec, steer_msg, agent_name, cancel, approval_backend)
                    reply = follow

            ev_msg = self.events.publish(rec.id, "message.completed", {"text": reply})
            self._mark_event_seq(rec, ev_msg)
            if reply:
                rec.preview = " ".join(reply.split())[:200]
            await self._refresh_diff(rec)
            if rec.queued_messages and not cancel.is_set():
                # Drain the next queued follow-up task FIFO while keeping the run active.
                self._persist_run(rec, extra_search_text=reply[:2000])
                self._drain_next_queued(rec)
                return
            rec.status = "completed"
            rec.updated_at = datetime.now(timezone.utc).isoformat()
            ev_done = self.events.publish(rec.id, "run.completed", rec.to_dict())
            self._mark_event_seq(rec, ev_done)
            self._persist_run(rec, extra_search_text=reply[:2000])
        except asyncio.CancelledError:
            if rec.status != "interrupted":
                rec.status = "interrupted"
                rec.updated_at = datetime.now(timezone.utc).isoformat()
                ev_int = self.events.publish(rec.id, "run.interrupted", rec.to_dict())
                self._mark_event_seq(rec, ev_int)
                self._persist_run(rec)
        except Exception as exc:
            clean_err = _strip_ansi(str(exc)).strip()
            rec.status = "failed"
            rec.error = clean_err
            rec.updated_at = datetime.now(timezone.utc).isoformat()
            ev_fail = self.events.publish(rec.id, "run.failed", {"error": clean_err, "run": rec.to_dict()})
            self._mark_event_seq(rec, ev_fail)
            self._persist_run(rec, extra_search_text=clean_err)
        finally:
            if registry is not None:
                try:
                    registry.set_backend(None, agent_name=agent_name)
                except Exception:
                    pass

    async def _run_mock_engine(
        self,
        rec: RunRecord,
        prompt: str,
        cancel: asyncio.Event,
        approval_backend: WebApprovalBackend,
    ) -> str:
        """Deterministic zero-LLM engine for tests and offline UI verification."""
        self.events.publish(rec.id, "step.thinking", {"text": f"Analyzing workspace {rec.workspace_name}..."})
        if "[SLOW]" in prompt:
            for _ in range(24):
                if cancel.is_set():
                    return ""
                await asyncio.sleep(0.05)
        else:
            await asyncio.sleep(0.02)
        if cancel.is_set():
            return ""

        if "[APPROVAL]" in prompt:
            from types import SimpleNamespace

            req = SimpleNamespace(
                tool_name="execute_command",
                arguments={"command": "pytest -q"},
                risk_level="high",
                context={"diff_preview": "--- a/app.py\n+++ b/app.py\n@@ -1 +1 @@\n-old\n+new\n"},
            )

            self.events.publish(rec.id, "tool.call", {"tool": "execute_command", "arguments": req.arguments})
            decision = await approval_backend.request_approval(req)
            approved = getattr(decision, "approved", False) if not isinstance(decision, dict) else bool(decision.get("approved"))
            self.events.publish(
                rec.id,
                "tool.result",
                {"tool": "execute_command", "approved": approved, "output": "ok" if approved else "denied"},
            )
            if not approved:
                msg = "Action denied by user in Inbox."
                self.events.publish(rec.id, "message.delta", {"text": msg})
                return msg

        if "[WRITE:" in prompt:
            # e.g. [WRITE:hello.txt=updated content] — strictly contained inside rec.cwd!
            marker = prompt.split("[WRITE:", 1)[1].split("]", 1)[0]
            if "=" in marker:
                rel, body = marker.split("=", 1)
                from aiui_code.security import resolve_within_root

                target = resolve_within_root(rec.cwd, rel.strip())
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(body + "\n", encoding="utf-8")
                self.events.publish(rec.id, "tool.call", {"tool": "write_file", "arguments": {"path": rel.strip()}})
                self.events.publish(rec.id, "tool.result", {"tool": "write_file", "output": f"Wrote {rel.strip()}"})

        if "[SUBAGENT:" in prompt or "[SUBAGENT_FG:" in prompt:
            is_fg = "[SUBAGENT_FG:" in prompt
            tag = "[SUBAGENT_FG:" if is_fg else "[SUBAGENT:"
            marker = prompt.split(tag, 1)[1].split("]", 1)[0]
            sub_name, sub_task = marker.split("=", 1) if "=" in marker else ("worker", marker)
            sub = await self.spawn_subagent(
                rec.id,
                sub_task.strip(),
                name=sub_name.strip() or "worker",
                background=False if is_fg else None,
                sender="main",
            )
            self.events.publish(rec.id, "tool.call", {"tool": "spawn_subagent", "arguments": {"name": sub.name, "task": sub.task, "mode": sub.mode}})
            self.events.publish(rec.id, "tool.result", {"tool": "spawn_subagent", "output": f"{sub.id} ({sub.mode}: {sub.status})"})

        text = f"Completed `{rec.mode}` run in `{rec.workspace_name}` for: {prompt}"
        self.events.publish(rec.id, "message.delta", {"text": text})
        return text

    async def _run_cli_backend(self, rec: RunRecord, prompt: str, cancel: asyncio.Event) -> str:
        """Stream live CliBackendDelta chunks from praisonai_code.cli_backends inside rec.cwd."""
        import os

        from praisonai_code.cli_backends import registry as cbr

        backend = cbr.resolve_cli_backend(rec.engine)
        if backend is None:
            raise RuntimeError(f"CLI backend {rec.engine!r} is not registered")

        # Allowlisted workspaces and isolated git worktrees are trusted by the user.
        if rec.engine == "gemini-cli" and hasattr(backend, "config"):
            backend.config.env["GEMINI_CLI_TRUST_WORKSPACE"] = "true"

        cmd_name = getattr(getattr(backend, "config", None), "command", rec.engine)
        resolved_bin = shutil.which(str(cmd_name)) or str(cmd_name)
        self.events.publish(
            rec.id,
            "step.thinking",
            {"text": f"Running {rec.engine} ({resolved_bin}) in {rec.workspace_name}…"},
        )

        def _extract_delta_text(delta: Any) -> str:
            text = str(getattr(delta, "content", "") or "")
            if text:
                return text
            meta = getattr(delta, "metadata", None)
            if not isinstance(meta, dict):
                return ""
            if isinstance(meta.get("result"), str):
                return meta["result"]
            ev_delta = meta.get("delta")
            if isinstance(ev_delta, dict) and isinstance(ev_delta.get("text"), str):
                return ev_delta["text"]
            msg = meta.get("message")
            if isinstance(msg, dict) and isinstance(msg.get("content"), list):
                parts = [str(p.get("text", "")) for p in msg["content"] if isinstance(p, dict) and p.get("type") == "text"]
                return "".join(parts)
            return ""

        full_prompt = self._build_conversation_prompt(rec, prompt)
        chunks: list[str] = []
        kwargs: dict[str, Any] = {"cwd": str(rec.cwd)}
        if rec.model:
            kwargs["model"] = rec.model

        async def _consume() -> None:
            async for delta in backend.stream(full_prompt, **kwargs):
                if cancel.is_set():
                    break
                delta_type = str(getattr(delta, "type", "") or getattr(delta, "kind", "text") or "text")
                content = _extract_delta_text(delta)
                if delta_type == "error":
                    raise RuntimeError(_strip_ansi(content or f"{rec.engine} returned an error"))
                if not content:
                    continue
                if delta_type in {"tool_call", "tool", "tool_use"}:
                    meta = getattr(delta, "metadata", {}) or {}
                    tool_name = str(meta.get("name") or getattr(delta, "tool_name", "tool"))
                    self.events.publish(rec.id, "tool.call", {"tool": tool_name, "output": content})
                elif delta_type == "thinking":
                    self.events.publish(rec.id, "step.thinking", {"text": content})
                elif delta_type in {"result", "assistant"}:
                    # Final summary frame — only append if nothing streamed yet to avoid duplication.
                    if not chunks:
                        chunks.append(content)
                        self.events.publish(rec.id, "message.delta", {"text": content})
                else:
                    chunks.append(content)
                    self.events.publish(rec.id, "message.delta", {"text": content})

        # Codex, Gemini, and Grok backends forward cwd= directly to their subprocess.
        # ClaudeCodeBackend.stream() currently inherits process cwd, so guard its cwd switch cleanly.
        if rec.engine == "claude-code":
            async with self._chdir_lock:
                prev_cwd = os.getcwd()
                os.chdir(rec.cwd)
                try:
                    await _consume()
                finally:
                    try:
                        os.chdir(prev_cwd)
                    except OSError:
                        pass
        else:
            await _consume()
        return "".join(chunks)

    def _build_workspace_tools(
        self,
        rec: RunRecord,
        approval_backend: WebApprovalBackend,
        *,
        loop: asyncio.AbstractEventLoop | None = None,
        include_subagent_tools: bool = True,
    ) -> list[Any]:
        """Build safe, workspace-contained file tools for the native PraisonAI Agent."""
        from types import SimpleNamespace

        from aiui_code.security import resolve_within_root

        root = rec.cwd

        def list_workspace_files(rel_dir: str = ".") -> str:
            """List files and subdirectories inside the active workspace or worktree."""
            target = resolve_within_root(root, rel_dir or ".")
            if not target.is_dir():
                return f"Not a directory: {rel_dir}"
            entries: list[str] = []
            for child in sorted(target.iterdir(), key=lambda p: (not p.is_dir(), p.name.lower())):
                if child.name in {".git", "node_modules", "__pycache__", ".venv", ".DS_Store", ".pytest_cache", ".ruff_cache", ".mypy_cache"}:
                    continue
                entries.append(f"{child.name}/" if child.is_dir() else child.name)
                if len(entries) >= 200:
                    break
            self.events.publish(rec.id, "tool.call", {"tool": "list_workspace_files", "arguments": {"rel_dir": rel_dir}})
            out = "\n".join(entries) or "(empty directory)"
            self.events.publish(rec.id, "tool.result", {"tool": "list_workspace_files", "output": f"{len(entries)} entries"})
            return out

        def read_workspace_file(path: str, max_chars: int = 16000) -> str:
            """Read a UTF-8 text file contained within the active workspace or worktree."""
            target = resolve_within_root(root, path)
            if not target.is_file():
                return f"File not found: {path}"
            self.events.publish(rec.id, "tool.call", {"tool": "read_workspace_file", "arguments": {"path": path}})
            content = target.read_text(encoding="utf-8", errors="replace")[: max(100, min(max_chars, 64000))]
            self.events.publish(rec.id, "tool.result", {"tool": "read_workspace_file", "output": f"Read {len(content)} chars from {path}"})
            return content

        def search_workspace_files(query: str, rel_dir: str = ".") -> str:
            """Search for a case-insensitive text query across workspace files."""
            q = (query or "").strip()
            if not q:
                return "Empty search query."
            target = resolve_within_root(root, rel_dir or ".")
            self.events.publish(rec.id, "tool.call", {"tool": "search_workspace_files", "arguments": {"query": q, "rel_dir": rel_dir}})
            matches: list[str] = []
            skip = {".git", "node_modules", "__pycache__", ".venv", "dist", "build"}
            q_low = q.lower()
            for path_obj in target.rglob("*"):
                if any(part in skip for part in path_obj.parts) or not path_obj.is_file():
                    continue
                try:
                    resolved = resolve_within_root(root, path_obj)
                    if resolved.stat().st_size > 250_000:
                        continue
                    for idx, line in enumerate(resolved.read_text(encoding="utf-8", errors="ignore").splitlines(), start=1):
                        if q_low in line.lower():
                            rel = resolved.relative_to(Path(root).resolve()).as_posix()
                            matches.append(f"{rel}:{idx}: {line.strip()[:140]}")
                            if len(matches) >= 50:
                                break
                except Exception:
                    continue
                if len(matches) >= 50:
                    break
            self.events.publish(rec.id, "tool.result", {"tool": "search_workspace_files", "output": f"{len(matches)} matches"})
            return "\n".join(matches) or f"No matches found for {q!r}."

        tools: list[Any] = [list_workspace_files, read_workspace_file, search_workspace_files]
        if rec.mode != "plan":
            def write_workspace_file(path: str, content: str) -> str:
                """Create or overwrite a UTF-8 file strictly inside the active workspace/worktree."""
                target = resolve_within_root(root, path)
                self.events.publish(rec.id, "tool.call", {"tool": "write_workspace_file", "arguments": {"path": path, "bytes": len(content)}})
                if rec.mode == "safe":
                    req = SimpleNamespace(
                        tool_name="write_workspace_file",
                        arguments={"path": path, "bytes": len(content)},
                        risk_level="medium",
                        context={"diff_preview": f"+++ b/{path}\n{content[:600]}"},
                    )
                    decision = approval_backend.request_approval_sync(req)
                    approved = getattr(decision, "approved", False) if not isinstance(decision, dict) else bool(decision.get("approved"))
                    if not approved:
                        self.events.publish(rec.id, "tool.result", {"tool": "write_workspace_file", "approved": False, "output": f"Denied write to {path}"})
                        return f"User denied write to {path}."
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(content, encoding="utf-8")
                self.events.publish(rec.id, "tool.result", {"tool": "write_workspace_file", "approved": True, "output": f"Wrote {len(content)} chars to {path}"})
                return f"Wrote {path} ({len(content)} chars)."

            def edit_workspace_file(path: str, old_text: str, new_text: str) -> str:
                """Replace an exact snippet inside a workspace file."""
                target = resolve_within_root(root, path)
                if not target.is_file():
                    return f"File not found: {path}"
                current = target.read_text(encoding="utf-8", errors="replace")
                if old_text not in current:
                    return f"Target text not found in {path}."
                self.events.publish(rec.id, "tool.call", {"tool": "edit_workspace_file", "arguments": {"path": path}})
                if rec.mode == "safe":
                    req = SimpleNamespace(
                        tool_name="edit_workspace_file",
                        arguments={"path": path},
                        risk_level="medium",
                        context={"diff_preview": f"--- a/{path}\n-{old_text[:300]}\n+++ b/{path}\n+{new_text[:300]}"},
                    )
                    decision = approval_backend.request_approval_sync(req)
                    approved = getattr(decision, "approved", False) if not isinstance(decision, dict) else bool(decision.get("approved"))
                    if not approved:
                        self.events.publish(rec.id, "tool.result", {"tool": "edit_workspace_file", "approved": False, "output": f"Denied edit to {path}"})
                        return f"User denied edit to {path}."
                updated = current.replace(old_text, new_text, 1)
                target.write_text(updated, encoding="utf-8")
                self.events.publish(rec.id, "tool.result", {"tool": "edit_workspace_file", "approved": True, "output": f"Edited {path}"})
                return f"Updated {path}."

            tools.extend([write_workspace_file, edit_workspace_file])
        if include_subagent_tools and loop is not None:
            import json as _json

            def spawn_subagent(task: str, name: str = "subagent", background: bool | None = None) -> str:
                """Delegate a focused task to a sub-agent. Runs in the background by default so the main agent stays unblocked; pass background=False to block until completion."""
                self.events.publish(
                    rec.id,
                    "tool.call",
                    {"tool": "spawn_subagent", "arguments": {"name": name, "task": task, "background": background}},
                )
                fut = asyncio.run_coroutine_threadsafe(
                    self.spawn_subagent(rec.id, task, name=name, background=background, sender="main"),
                    loop,
                )
                sub = fut.result(timeout=300)
                out = _json.dumps(
                    {
                        "subagent_id": sub.id,
                        "name": sub.name,
                        "mode": sub.mode,
                        "status": sub.status,
                        "output": sub.output,
                        "active_subagents": rec.active_subagents,
                    }
                )
                self.events.publish(
                    rec.id,
                    "tool.result",
                    {"tool": "spawn_subagent", "output": f"{sub.name} ({sub.id}) — {sub.mode} ({sub.status})"},
                )
                return out

            def send_subagent_message(subagent_id: str, message: str, background: bool | None = None) -> str:
                """Send a follow-up message or instruction directly to an existing sub-agent."""
                self.events.publish(
                    rec.id,
                    "tool.call",
                    {"tool": "send_subagent_message", "arguments": {"subagent_id": subagent_id, "message": message}},
                )
                fut = asyncio.run_coroutine_threadsafe(
                    self.send_subagent_message(rec.id, subagent_id, message, sender="main", background=background),
                    loop,
                )
                sub = fut.result(timeout=300)
                out = _json.dumps({"subagent_id": sub.id, "name": sub.name, "status": sub.status, "output": sub.output})
                self.events.publish(rec.id, "tool.result", {"tool": "send_subagent_message", "output": f"Sent to {sub.name} ({sub.status})"})
                return out

            def list_subagents() -> str:
                """List all sub-agents spawned for this task along with their current status and output."""
                items = self.list_subagents(rec.id)
                return _json.dumps(
                    {
                        "subagent_mode": rec.subagent_mode,
                        "active_subagents": rec.active_subagents,
                        "total_subagents": len(items),
                        "subagents": [
                            {
                                "id": s["id"],
                                "name": s["name"],
                                "mode": s["mode"],
                                "status": s["status"],
                                "task": s["task"],
                                "output": s["output"][:600],
                            }
                            for s in items
                        ],
                    }
                )

            def get_subagent_result(subagent_id: str) -> str:
                """Inspect a sub-agent's current status, full output, and message history."""
                sub = self.get_subagent(rec.id, subagent_id)
                if sub is None:
                    return _json.dumps({"error": f"Unknown subagent: {subagent_id}"})
                return _json.dumps(sub.to_dict(include_messages=True))

            tools.extend([spawn_subagent, send_subagent_message, list_subagents, get_subagent_result])
        if self.memory is not None:
            def read_project_memory(topic: str) -> str:
                """Read a saved project memory topic markdown file listed in MEMORY.md."""
                text = self.memory.read_topic(rec.workspace_path, topic)
                return text or f"No memory topic named {topic!r}."

            def save_project_memory(topic: str, summary: str, content: str) -> str:
                """Save a concise reusable project note (build/test command, convention, gotcha) to MEMORY.md + topic.md."""
                import json as _json

                return _json.dumps(self.memory.save_topic(rec.workspace_path, topic, summary, content))

            tools.extend([read_project_memory, save_project_memory])
        return tools

    def _build_conversation_prompt(self, rec: RunRecord, prompt: str) -> str:
        """Include prior turns from this run so follow-ups and diff review comments retain context."""
        history = self.events.history(rec.id)
        # Exclude the current turn's own message.user (and any subsequent status events).
        last_user_idx = -1
        for i in range(len(history) - 1, -1, -1):
            if history[i]["type"] == "message.user":
                last_user_idx = i
                break
        prior_events = history[:last_user_idx] if last_user_idx >= 0 else history
        prior: list[str] = []
        for ev in prior_events:
            if ev["type"] == "message.user":
                prior.append(f"User: {ev['payload'].get('text', '')}")
            elif ev["type"] == "message.completed":
                prior.append(f"Assistant: {ev['payload'].get('text', '')}")
        subs = list(self._subagents.get(rec.id, {}).values())
        sub_note = ""
        if subs:
            lines = [
                f"- {s.name} ({s.id}, {s.status}, {s.mode}): {s.task[:100]}"
                + (f" -> {s.output[:160]}" if s.output else "")
                for s in subs[-6:]
            ]
            sub_note = "Current sub-agents in this run:\n" + "\n".join(lines) + "\n\n"
        if not prior:
            return f"{sub_note}{prompt}" if sub_note else prompt
        recent = "\n\n".join(prior[-6:])
        return f"{sub_note}Previous conversation in this run:\n{recent}\n\nLatest request:\n{prompt}"

    def _get_memory_snapshot(self, rec: RunRecord) -> str:
        """Freeze MEMORY.md once per run so mid-run saves never bust provider prompt caches."""
        if rec.memory_snapshot is None:
            rec.memory_snapshot = self.memory.load_index(rec.workspace_path) if self.memory is not None else ""
        return rec.memory_snapshot

    async def _run_praisonai_engine(
        self,
        rec: RunRecord,
        prompt: str,
        agent_name: str,
        cancel: asyncio.Event,
        approval_backend: WebApprovalBackend,
    ) -> str:
        """Run a PraisonAI Agent lazily inside the workspace/worktree with contained tools."""
        self.events.publish(rec.id, "step.thinking", {"text": f"Working in {rec.workspace_name} ({rec.mode} mode)..."})
        loop = asyncio.get_running_loop()
        tools = self._build_workspace_tools(rec, approval_backend, loop=loop, include_subagent_tools=True)
        full_prompt = self._build_conversation_prompt(rec, prompt)

        def _invoke() -> str:
            from praisonaiagents import Agent

            mode_rule = (
                "You are in PLAN mode: inspect files read-only and produce a clear step-by-step plan without modifying files."
                if rec.mode == "plan"
                else "Keep edits minimal, safe, and tested using the workspace tools."
            )
            sub_rule = (
                f"Handle straightforward requests directly yourself without spawning sub-agents. "
                f"When a task is complex, multi-part, or benefits from parallel investigation/execution "
                f"(or when the user asks), delegate focused subtasks via spawn_subagent(task, name=...) "
                f"(default mode: {rec.subagent_mode}, so you stay responsive while sub-agents work asynchronously; "
                "pass background=False only when you must wait inline). Any new messages the user sends while "
                "sub-agents are running are forwarded automatically, and you can also inspect or coordinate with "
                "list_subagents(), get_subagent_result(subagent_id), and send_subagent_message(subagent_id, message)."
            )
            mem_index = self._get_memory_snapshot(rec)
            mem_block = (
                f"\n\nWorkspace MEMORY.md index (call read_project_memory(topic) for details or save_project_memory to record durable repo conventions):\n{mem_index}"
                if mem_index
                else ""
            )
            instructions = (
                f"You are PraisonAI Code operating inside workspace directory: {rec.cwd}. "
                f"Branch: {rec.branch or 'default'}. {mode_rule} {sub_rule} "
                "Always use the provided workspace tools (list_workspace_files, read_workspace_file, search_workspace_files) "
                f"to inspect real files instead of guessing.{mem_block}"
            )
            kwargs: dict[str, Any] = {
                "name": agent_name,
                "role": "Software Engineer",
                "goal": "Inspect, implement, and verify requested code changes accurately",
                "instructions": instructions,
                "tools": tools,
                "output": "silent",
                "message_steering": True,
            }
            ic = None
            try:
                from praisonaiagents.agent.interrupt import InterruptController

                ic = InterruptController()
                kwargs["interrupt_controller"] = ic
            except Exception:
                ic = None
            if rec.model:
                kwargs["llm"] = rec.model
            agent = Agent(**kwargs)
            self._active_agents[rec.id] = agent
            if ic is not None:
                self._interrupt_controllers[rec.id] = ic
            try:
                result = agent.start(full_prompt)
                return str(result or "")
            finally:
                self._active_agents.pop(rec.id, None)
                self._interrupt_controllers.pop(rec.id, None)

        out = await asyncio.to_thread(_invoke)
        if not cancel.is_set() and out:
            self.events.publish(rec.id, "message.delta", {"text": out})
        return out

    async def refresh_diff(self, run_id: str) -> None:
        """Recompute diff stats for a run and publish diff.updated."""
        rec = self._runs.get(run_id)
        if rec is None:
            return
        await self._refresh_diff(rec)

    async def _refresh_diff(self, rec: RunRecord) -> None:
        try:
            if not Path(rec.cwd).exists():
                rec.additions = 0
                rec.deletions = 0
                rec.changed_files = 0
                self.events.publish(
                    rec.id,
                    "diff.updated",
                    {
                        "additions": 0,
                        "deletions": 0,
                        "changed_files": 0,
                        "branch": rec.branch,
                    },
                )
                return
            summary = await self.diffs.diff_summary(rec.cwd)
            rec.additions = int(summary.get("additions", 0))
            rec.deletions = int(summary.get("deletions", 0))
            rec.changed_files = len(summary.get("files", []))
            self.events.publish(
                rec.id,
                "diff.updated",
                {
                    "additions": rec.additions,
                    "deletions": rec.deletions,
                    "changed_files": rec.changed_files,
                    "branch": summary.get("branch", rec.branch),
                },
            )
        except Exception:
            pass

    async def shutdown(self) -> None:
        """Cancel active runs and pending approvals cleanly during ASGI lifespan shutdown."""
        for run_id in list(self._tasks):
            flag = self._cancel_flags.get(run_id)
            if flag:
                flag.set()
            self.approvals.cancel_for_run(run_id)
            task = self._tasks.get(run_id)
            if task and not task.done():
                task.cancel()
        for sub_task in list(self._subagent_tasks.values()):
            if not sub_task.done():
                sub_task.cancel()
        if self._subagent_tasks:
            await asyncio.gather(*self._subagent_tasks.values(), return_exceptions=True)
        self._subagent_tasks.clear()
        if self._tasks:
            await asyncio.gather(*self._tasks.values(), return_exceptions=True)
        self._tasks.clear()


__all__ = [
    "LocalCodeRunner",
    "RunRecord",
    "RunnerBackendProtocol",
    "SubagentRecord",
    "format_line_comments_prompt",
    "probe_engines",
]
