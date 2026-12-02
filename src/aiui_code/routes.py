"""Starlette HTTP and WebSocket routes for aiui-code mounted at /api/plugins/code/*."""

from __future__ import annotations

import asyncio
from pathlib import Path
from typing import Any

from starlette.requests import Request
from starlette.responses import JSONResponse
from starlette.routing import BaseRoute, Route, WebSocketRoute
from starlette.websockets import WebSocket, WebSocketDisconnect

from aiui_code.approvals import ApprovalInbox
from aiui_code.checkpoints import CheckpointBridge
from aiui_code.events import RunEventBus
from aiui_code.git_diff import GitDiffService
from aiui_code.memory import ProjectMemoryStore
from aiui_code.persistence import CodePersistence
from aiui_code.pty_service import PtySessionManager
from aiui_code.runner import LocalCodeRunner, probe_engines
from aiui_code.security import SecurityError
from aiui_code.workspaces import WorkspaceRegistry, default_state_dir
from aiui_code.worktrees import WorktreeService


class CodeServiceContainer:
    """Holds all domain services for one CodePlugin instance."""

    def __init__(
        self,
        *,
        state_dir: Path | None = None,
        allow_web_add: bool = True,
        enable_terminal: bool = False,
    ) -> None:
        resolved_dir = state_dir if state_dir is not None else default_state_dir()
        self.persistence = CodePersistence(resolved_dir)
        self.memory = ProjectMemoryStore(resolved_dir)
        self.events = RunEventBus(persistence=self.persistence)
        self.workspaces = WorkspaceRegistry(state_dir=resolved_dir, allow_web_add=allow_web_add)
        self.worktrees = WorktreeService()
        self.diffs = GitDiffService()
        self.checkpoints = CheckpointBridge()
        self.approvals = ApprovalInbox(self.events)
        self.runner = LocalCodeRunner(
            workspaces=self.workspaces,
            worktrees=self.worktrees,
            diffs=self.diffs,
            checkpoints=self.checkpoints,
            events=self.events,
            approvals=self.approvals,
            persistence=self.persistence,
            memory=self.memory,
        )
        self.pty = PtySessionManager(enabled=enable_terminal)

    async def shutdown(self) -> None:
        await self.runner.shutdown()
        await self.pty.shutdown()


async def _json_body(request: Request) -> dict[str, Any]:
    try:
        raw = await request.json()
    except ValueError:
        return {}
    return raw if isinstance(raw, dict) else {}


def build_routes(svc: CodeServiceContainer) -> list[BaseRoute]:
    """Return all HTTP and WebSocket routes relative to /api/plugins/code."""

    async def health(request: Request) -> JSONResponse:
        return JSONResponse(
            {
                "status": "ok",
                "workspaces": len(svc.workspaces.list()),
                "runs": len(svc.runner.list_runs()),
                "pending_approvals": len(svc.approvals.list(status="pending")),
                "terminal_enabled": svc.pty.enabled,
            }
        )

    async def list_engines(request: Request) -> JSONResponse:
        return JSONResponse({"engines": probe_engines()})

    async def list_workspaces(request: Request) -> JSONResponse:
        return JSONResponse(
            {
                "workspaces": [w.to_dict() for w in svc.workspaces.list()],
                "allow_web_add": svc.workspaces.allow_web_add,
            }
        )

    async def add_workspace(request: Request) -> JSONResponse:
        body = await _json_body(request)
        path = str(body.get("path") or "").strip()
        name = str(body.get("name") or "").strip() or None
        if not path:
            return JSONResponse({"error": "Workspace path is required"}, status_code=400)
        try:
            rec = svc.workspaces.add(path, name=name, from_web=True)
        except SecurityError as exc:
            return JSONResponse({"error": str(exc)}, status_code=403)
        except ValueError as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        return JSONResponse(rec.to_dict(), status_code=201)

    async def delete_workspace(request: Request) -> JSONResponse:
        ws_id = request.path_params["ws_id"]
        try:
            removed = svc.workspaces.remove(ws_id, from_web=True)
        except SecurityError as exc:
            return JSONResponse({"error": str(exc)}, status_code=403)
        if not removed:
            return JSONResponse({"error": "Workspace not found"}, status_code=404)
        return JSONResponse({"removed": True, "id": ws_id})

    async def list_workspace_files(request: Request) -> JSONResponse:
        ws_id = request.path_params["ws_id"]
        rel_dir = request.query_params.get("dir", ".")
        try:
            files = svc.workspaces.list_files(ws_id, rel_dir=rel_dir)
        except KeyError:
            return JSONResponse({"error": "Workspace not found"}, status_code=404)
        except SecurityError as exc:
            return JSONResponse({"error": str(exc)}, status_code=403)
        return JSONResponse({"workspace_id": ws_id, "files": files})

    async def get_workspace_memory(request: Request) -> JSONResponse:
        ws_id = request.path_params["ws_id"]
        ws = svc.workspaces.get(ws_id)
        if ws is None:
            return JSONResponse({"error": "Workspace not found"}, status_code=404)
        return JSONResponse(
            {
                "workspace_id": ws_id,
                "index": svc.memory.load_index(ws.path),
                "topics": svc.memory.list_topics(ws.path),
            }
        )

    async def get_workspace_memory_topic(request: Request) -> JSONResponse:
        ws_id = request.path_params["ws_id"]
        topic = request.path_params["topic"]
        ws = svc.workspaces.get(ws_id)
        if ws is None:
            return JSONResponse({"error": "Workspace not found"}, status_code=404)
        try:
            text = svc.memory.read_topic(ws.path, topic)
        except ValueError as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        if not text:
            return JSONResponse({"error": f"Memory topic {topic!r} not found"}, status_code=404)
        return JSONResponse({"workspace_id": ws_id, "topic": topic, "content": text})

    async def put_workspace_memory_topic(request: Request) -> JSONResponse:
        ws_id = request.path_params["ws_id"]
        topic = request.path_params["topic"]
        ws = svc.workspaces.get(ws_id)
        if ws is None:
            return JSONResponse({"error": "Workspace not found"}, status_code=404)
        body = await _json_body(request)
        content = str(body.get("content") or "").strip()
        summary = str(body.get("summary") or topic).strip()
        if not content:
            return JSONResponse({"error": "Memory content is required"}, status_code=400)
        try:
            res = svc.memory.save_topic(ws.path, topic, summary, content)
        except ValueError as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        return JSONResponse({"workspace_id": ws_id, **res})

    async def get_tool_result(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        seq = int(request.path_params["seq"])
        if svc.runner.get_run(run_id) is None:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        text = svc.persistence.read_tool_output(run_id, seq)
        if text is None:
            return JSONResponse({"error": "Offloaded tool output not found"}, status_code=404)
        return JSONResponse({"run_id": run_id, "seq": seq, "output": text})

    async def list_runs(request: Request) -> JSONResponse:
        ws_id = request.query_params.get("workspace_id") or None
        include_archived = request.query_params.get("include_archived", "").lower() in {"1", "true", "yes"}
        return JSONResponse({"runs": svc.runner.list_runs(workspace_id=ws_id, include_archived=include_archived)})

    async def search_runs(request: Request) -> JSONResponse:
        q = request.query_params.get("q", "")
        include_archived = request.query_params.get("include_archived", "").lower() in {"1", "true", "yes"}
        try:
            limit = max(1, min(int(request.query_params.get("limit", "20")), 100))
        except ValueError:
            limit = 20
        return JSONResponse({"query": q, "runs": svc.runner.search_runs(q, include_archived=include_archived, limit=limit)})

    async def patch_run(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        body = await _json_body(request)
        try:
            rec = svc.runner.update_run(
                run_id,
                is_pinned=body.get("is_pinned") if "is_pinned" in body else None,
                archived=body.get("archived") if "archived" in body else None,
                title=str(body["title"]) if "title" in body and body["title"] is not None else None,
                auto_synthesize=body.get("auto_synthesize") if "auto_synthesize" in body else None,
            )
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        return JSONResponse(rec.to_dict())

    async def post_mark_read(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        body = await _json_body(request)
        raw_seq = body.get("seq")
        seq = int(raw_seq) if isinstance(raw_seq, int) else None
        try:
            rec = svc.runner.mark_read(run_id, seq=seq)
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        return JSONResponse(rec.to_dict())

    async def create_run(request: Request) -> JSONResponse:
        body = await _json_body(request)
        try:
            rec = await svc.runner.start_run(
                workspace_id=str(body.get("workspace_id") or ""),
                prompt=str(body.get("prompt") or ""),
                engine=str(body.get("engine") or "praisonai"),
                model=str(body.get("model") or ""),
                mode=str(body.get("mode") or "safe"),
                subagent_mode=str(body.get("subagent_mode") or "background"),
                busy_mode=str(body.get("busy_mode") or "steer"),
                use_worktree=bool(body.get("worktree", True)),
                title=str(body.get("title") or ""),
            )
        except KeyError as exc:
            return JSONResponse({"error": str(exc)}, status_code=404)
        except (ValueError, SecurityError) as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        return JSONResponse(rec.to_dict(), status_code=201)

    async def get_run(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        rec = svc.runner.get_run(run_id)
        if rec is None:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        return JSONResponse(
            {
                "run": rec.to_dict(),
                "events": svc.events.history(run_id),
                "subagents": svc.runner.list_subagents(run_id),
                "queued": [q.to_dict() for q in rec.queued_messages],
            }
        )

    async def delete_run(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        if not await svc.runner.delete_run(run_id):
            return JSONResponse({"error": "Run not found"}, status_code=404)
        return JSONResponse({"deleted": True, "id": run_id})

    async def retry_run(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        try:
            rec = await svc.runner.retry_run(run_id)
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        return JSONResponse(rec.to_dict())

    async def post_message(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        body = await _json_body(request)
        comments = body.get("line_comments") if isinstance(body.get("line_comments"), list) else None
        raw_mode = str(body.get("mode") or "").strip() or None
        raw_delivery = str(body.get("delivery") or "auto").strip() or "auto"
        try:
            rec = await svc.runner.send_message(
                run_id,
                str(body.get("text") or ""),
                line_comments=comments,
                mode=raw_mode,
                delivery=raw_delivery,
                sender=str(body.get("sender") or "user"),
            )
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        except ValueError as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        return JSONResponse(rec.to_dict())

    async def post_steer(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        body = await _json_body(request)
        try:
            res = await svc.runner.steer(
                run_id,
                str(body.get("instruction") or body.get("text") or ""),
                sender=str(body.get("sender") or "user"),
            )
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        except ValueError as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        return JSONResponse(res)

    async def get_queue(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        try:
            return JSONResponse(svc.runner.list_queue(run_id))
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)

    async def post_queue(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        body = await _json_body(request)
        comments = body.get("line_comments") if isinstance(body.get("line_comments"), list) else None
        raw_mode = str(body.get("mode") or "").strip() or None
        try:
            item = await svc.runner.queue_message(
                run_id,
                str(body.get("text") or body.get("content") or ""),
                line_comments=comments,
                mode=raw_mode,
                sender=str(body.get("sender") or "user"),
            )
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        except ValueError as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        qstate = svc.runner.list_queue(run_id)
        return JSONResponse({"item": item.to_dict(), **qstate}, status_code=201)

    async def delete_queue_item(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        item_id = request.path_params["item_id"]
        try:
            removed = svc.runner.remove_queued_message(run_id, item_id)
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        if not removed:
            return JSONResponse({"error": "Queued message not found"}, status_code=404)
        return JSONResponse({"removed": True, "id": item_id, **svc.runner.list_queue(run_id)})

    async def promote_queue_item(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        item_id = request.path_params["item_id"]
        try:
            res = await svc.runner.promote_queued_message(run_id, item_id)
        except KeyError as exc:
            return JSONResponse({"error": str(exc)}, status_code=404)
        return JSONResponse({**res, **svc.runner.list_queue(run_id)})

    async def post_busy_mode(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        body = await _json_body(request)
        try:
            rec = svc.runner.set_busy_mode(run_id, str(body.get("busy_mode") or body.get("mode") or ""))
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        except ValueError as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        return JSONResponse(rec.to_dict())

    async def list_subagents(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        rec = svc.runner.get_run(run_id)
        if rec is None:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        subs = svc.runner.list_subagents(run_id)
        return JSONResponse(
            {
                "run_id": run_id,
                "subagent_mode": rec.subagent_mode,
                "active_subagents": rec.active_subagents,
                "total_subagents": len(subs),
                "subagents": subs,
            }
        )

    async def spawn_subagent(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        body = await _json_body(request)
        raw_bg = body.get("background")
        mode_str = str(body.get("mode") or "").strip().lower()
        bg: bool | None = (
            bool(raw_bg)
            if raw_bg is not None
            else (True if mode_str == "background" else (False if mode_str == "foreground" else None))
        )
        try:
            sub = await svc.runner.spawn_subagent(
                run_id,
                str(body.get("task") or body.get("prompt") or ""),
                name=str(body.get("name") or "subagent"),
                background=bg,
                sender=str(body.get("sender") or "user"),
            )
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        except ValueError as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        rec = svc.runner.get_run(run_id)
        code = 202 if sub.background and sub.status == "running" else 201
        return JSONResponse(
            {
                "subagent": sub.to_dict(include_messages=True),
                "active_subagents": rec.active_subagents if rec else 0,
            },
            status_code=code,
        )

    async def set_subagent_mode(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        body = await _json_body(request)
        try:
            rec = svc.runner.set_subagent_mode(run_id, str(body.get("subagent_mode") or body.get("mode") or ""))
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        except ValueError as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        return JSONResponse(rec.to_dict())

    async def get_subagent(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        sub_id = request.path_params["sub_id"]
        try:
            sub = svc.runner.get_subagent(run_id, sub_id)
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        if sub is None:
            return JSONResponse({"error": "Sub-agent not found"}, status_code=404)
        return JSONResponse({"subagent": sub.to_dict(include_messages=True)})

    async def post_subagent_message(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        sub_id = request.path_params["sub_id"]
        body = await _json_body(request)
        raw_bg = body.get("background")
        mode_str = str(body.get("mode") or "").strip().lower()
        bg: bool | None = (
            bool(raw_bg)
            if raw_bg is not None
            else (True if mode_str == "background" else (False if mode_str == "foreground" else None))
        )
        try:
            sub = await svc.runner.send_subagent_message(
                run_id,
                sub_id,
                str(body.get("text") or body.get("content") or body.get("message") or ""),
                sender=str(body.get("sender") or "user"),
                background=bg,
            )
        except KeyError as exc:
            return JSONResponse({"error": str(exc)}, status_code=404)
        except ValueError as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        return JSONResponse(
            {"subagent": sub.to_dict(include_messages=True)},
            status_code=202 if sub.status == "running" else 200,
        )

    async def post_subagent_cancel(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        sub_id = request.path_params["sub_id"]
        try:
            sub = await svc.runner.cancel_subagent(run_id, sub_id)
        except KeyError as exc:
            return JSONResponse({"error": str(exc)}, status_code=404)
        return JSONResponse({"subagent": sub.to_dict(include_messages=True)})

    async def post_interrupt(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        try:
            res = await svc.runner.interrupt(run_id)
        except KeyError:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        return JSONResponse(res)

    async def get_run_diff(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        rec = svc.runner.get_run(run_id)
        if rec is None:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        summary = await svc.diffs.diff_summary(rec.cwd)
        return JSONResponse(summary)

    async def post_commit(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        rec = svc.runner.get_run(run_id)
        if rec is None:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        body = await _json_body(request)
        try:
            res = await svc.diffs.commit(rec.cwd, str(body.get("message") or ""))
        except (ValueError, RuntimeError) as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        await svc.runner.refresh_diff(run_id)
        return JSONResponse(res)

    async def post_worktree_merge(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        rec = svc.runner.get_run(run_id)
        if rec is None:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        if not rec.is_worktree or not rec.worktree_slug:
            return JSONResponse({"error": "Run does not have an isolated worktree"}, status_code=400)
        body = await _json_body(request)
        try:
            res = await svc.worktrees.merge(
                rec.workspace_path,
                rec.worktree_slug,
                branch=rec.branch or None,
                target_branch=str(body.get("target_branch") or "") or None,
            )
        except (SecurityError, RuntimeError) as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        await svc.runner.refresh_diff(run_id)
        return JSONResponse(res)

    async def post_worktree_discard(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        rec = svc.runner.get_run(run_id)
        if rec is None:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        if not rec.is_worktree or not rec.worktree_slug:
            return JSONResponse({"error": "Run does not have an isolated worktree"}, status_code=400)
        res = await svc.worktrees.discard(rec.workspace_path, rec.worktree_slug, branch=rec.branch or None)
        await svc.runner.refresh_diff(run_id)
        return JSONResponse(res)

    async def post_openship_review(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        rec = svc.runner.get_run(run_id)
        if rec is None:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        return JSONResponse(await svc.diffs.openship_review(rec.cwd))

    async def post_openship_draft_pr(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        rec = svc.runner.get_run(run_id)
        if rec is None:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        body = await _json_body(request)
        try:
            res = await svc.diffs.openship_draft_pr(
                rec.cwd,
                title=str(body.get("title") or rec.title),
                body=str(body.get("body") or ""),
                confirm=bool(body.get("confirm", False)),
            )
        except ValueError as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        return JSONResponse(res)

    async def list_checkpoints(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        rec = svc.runner.get_run(run_id)
        if rec is None:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        return JSONResponse({"checkpoints": await svc.checkpoints.list_checkpoints(rec.cwd)})

    async def restore_checkpoint(request: Request) -> JSONResponse:
        run_id = request.path_params["run_id"]
        cp_id = request.path_params["cp_id"]
        rec = svc.runner.get_run(run_id)
        if rec is None:
            return JSONResponse({"error": "Run not found"}, status_code=404)
        res = await svc.checkpoints.restore(rec.cwd, cp_id)
        await svc.runner.refresh_diff(run_id)
        return JSONResponse(res)

    async def list_approvals(request: Request) -> JSONResponse:
        status = request.query_params.get("status") or None
        return JSONResponse({"approvals": svc.approvals.list(status=status)})

    async def resolve_approval(request: Request) -> JSONResponse:
        approval_id = request.path_params["approval_id"]
        body = await _json_body(request)
        rec = svc.approvals.get(approval_id)
        if rec is None:
            return JSONResponse({"error": "Approval not found"}, status_code=404)
        ws = svc.workspaces.get(rec.workspace_id)
        resolved = svc.approvals.resolve(
            approval_id,
            approved=bool(body.get("approved", False)),
            scope=str(body.get("scope") or "once"),
            feedback=str(body.get("feedback") or ""),
            project_dir=ws.path if ws else None,
        )
        return JSONResponse(resolved.to_dict())

    async def ws_run_events(ws: WebSocket) -> None:
        run_id = ws.path_params["run_id"]
        try:
            after_seq = int(ws.query_params.get("after_seq", "0"))
        except ValueError:
            after_seq = 0
        await ws.accept()
        q = svc.events.subscribe_run(run_id)
        try:
            for ev in svc.events.history(run_id, after_seq=after_seq):
                await ws.send_json(ev)
            while True:
                ev = await q.get()
                await ws.send_json(ev)
        except (WebSocketDisconnect, asyncio.CancelledError):
            pass
        finally:
            svc.events.unsubscribe_run(run_id, q)

    async def ws_global_events(ws: WebSocket) -> None:
        await ws.accept()
        q = svc.events.subscribe_global()
        try:
            while True:
                ev = await q.get()
                await ws.send_json(ev)
        except (WebSocketDisconnect, asyncio.CancelledError):
            pass
        finally:
            svc.events.unsubscribe_global(q)

    async def ws_pty(ws: WebSocket) -> None:
        ws_id = ws.path_params["workspace_id"]
        rec = svc.workspaces.get(ws_id)
        if rec is None:
            await ws.close(code=4404, reason="Unknown workspace")
            return
        await svc.pty.attach(ws, cwd=Path(rec.path))

    async def post_ui_control(request: Request) -> JSONResponse:
        from aiui_code.mcp_server import validate_ui_control_payload

        body = await _json_body(request)
        try:
            clean = validate_ui_control_payload(body)
        except ValueError as exc:
            return JSONResponse({"error": str(exc)}, status_code=400)
        ev = svc.events.publish("_ui", "ui.control", clean)
        return JSONResponse({"dispatched": True, "control": clean, "event": ev})

    mcp_handler = None

    async def post_mcp(request: Request) -> JSONResponse:
        nonlocal mcp_handler
        from starlette.responses import Response

        from aiui_code.mcp_server import CodeMcpHandler

        if mcp_handler is None:
            mcp_handler = CodeMcpHandler.from_services(svc)
        try:
            raw = await request.json()
        except ValueError:
            return JSONResponse(
                {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}},
                status_code=400,
            )
        if isinstance(raw, list):
            replies = []
            for item in raw:
                res = await mcp_handler.handle_message(item)
                if res is not None:
                    replies.append(res)
            if not replies:
                return Response(status_code=202)
            return JSONResponse(replies)
        res = await mcp_handler.handle_message(raw)
        if res is None:
            return Response(status_code=202)
        return JSONResponse(res)

    return [
        Route("/health", health, methods=["GET"]),
        Route("/engines", list_engines, methods=["GET"]),
        Route("/workspaces", list_workspaces, methods=["GET"]),
        Route("/workspaces", add_workspace, methods=["POST"]),
        Route("/workspaces/{ws_id}", delete_workspace, methods=["DELETE"]),
        Route("/workspaces/{ws_id}/files", list_workspace_files, methods=["GET"]),
        Route("/workspaces/{ws_id}/memory", get_workspace_memory, methods=["GET"]),
        Route("/workspaces/{ws_id}/memory/{topic}", get_workspace_memory_topic, methods=["GET"]),
        Route("/workspaces/{ws_id}/memory/{topic}", put_workspace_memory_topic, methods=["PUT"]),
        Route("/runs", list_runs, methods=["GET"]),
        Route("/runs", create_run, methods=["POST"]),
        Route("/search", search_runs, methods=["GET"]),
        Route("/runs/{run_id}", get_run, methods=["GET"]),
        Route("/runs/{run_id}", patch_run, methods=["PATCH"]),
        Route("/runs/{run_id}", delete_run, methods=["DELETE"]),
        Route("/runs/{run_id}/read", post_mark_read, methods=["POST"]),
        Route("/runs/{run_id}/tool-results/{seq:int}", get_tool_result, methods=["GET"]),
        Route("/runs/{run_id}/retry", retry_run, methods=["POST"]),
        Route("/runs/{run_id}/message", post_message, methods=["POST"]),
        Route("/runs/{run_id}/steer", post_steer, methods=["POST"]),
        Route("/runs/{run_id}/queue", get_queue, methods=["GET"]),
        Route("/runs/{run_id}/queue", post_queue, methods=["POST"]),
        Route("/runs/{run_id}/queue/{item_id}", delete_queue_item, methods=["DELETE"]),
        Route("/runs/{run_id}/queue/{item_id}/promote", promote_queue_item, methods=["POST"]),
        Route("/runs/{run_id}/busy-mode", post_busy_mode, methods=["POST"]),
        Route("/runs/{run_id}/subagents", list_subagents, methods=["GET"]),
        Route("/runs/{run_id}/subagents", spawn_subagent, methods=["POST"]),
        Route("/runs/{run_id}/subagents/mode", set_subagent_mode, methods=["POST"]),
        Route("/runs/{run_id}/subagents/{sub_id}", get_subagent, methods=["GET"]),
        Route("/runs/{run_id}/subagents/{sub_id}/message", post_subagent_message, methods=["POST"]),
        Route("/runs/{run_id}/subagents/{sub_id}/cancel", post_subagent_cancel, methods=["POST"]),
        Route("/runs/{run_id}/interrupt", post_interrupt, methods=["POST"]),
        Route("/runs/{run_id}/diff", get_run_diff, methods=["GET"]),
        Route("/runs/{run_id}/commit", post_commit, methods=["POST"]),
        Route("/runs/{run_id}/worktree/merge", post_worktree_merge, methods=["POST"]),
        Route("/runs/{run_id}/worktree/discard", post_worktree_discard, methods=["POST"]),
        Route("/runs/{run_id}/openship/review", post_openship_review, methods=["POST"]),
        Route("/runs/{run_id}/openship/draft-pr", post_openship_draft_pr, methods=["POST"]),
        Route("/runs/{run_id}/checkpoints", list_checkpoints, methods=["GET"]),
        Route("/runs/{run_id}/checkpoints/{cp_id}/restore", restore_checkpoint, methods=["POST"]),
        Route("/approvals", list_approvals, methods=["GET"]),
        Route("/approvals/{approval_id}/resolve", resolve_approval, methods=["POST"]),
        Route("/ui/control", post_ui_control, methods=["POST"]),
        Route("/mcp", post_mcp, methods=["POST"]),
        WebSocketRoute("/ws/runs/{run_id}", ws_run_events),
        WebSocketRoute("/ws/events", ws_global_events),
        WebSocketRoute("/ws/pty/{workspace_id}", ws_pty),
    ]
