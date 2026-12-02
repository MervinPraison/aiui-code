"""Zero-dependency MCP server (JSON-RPC 2.0) for aiui-code — stdio + embedded HTTP."""

from __future__ import annotations

import asyncio
import json
import sys
from collections.abc import Awaitable, Callable
from typing import Any

from aiui_code import __version__
from aiui_code.client import CodeClient, CodeClientError

PROTOCOL_VERSION = "2025-03-26"
ALLOWED_UI_TABS = {"diff", "inbox", "terminal"}


def _obj_schema(properties: dict[str, Any], required: list[str] | None = None) -> dict[str, Any]:
    schema: dict[str, Any] = {
        "type": "object",
        "properties": properties,
        "additionalProperties": False,
    }
    if required:
        schema["required"] = required
    return schema


MCP_TOOLS: list[dict[str, Any]] = [
    {
        "name": "code_status",
        "description": "Get live aiui-code dashboard health, workspace count, active runs, pending approvals, and terminal state.",
        "inputSchema": _obj_schema({}),
    },
    {
        "name": "code_list_engines",
        "description": "List coding engines detected by the dashboard (praisonai, claude-code, codex-cli, gemini-cli, grok-cli).",
        "inputSchema": _obj_schema({}),
    },
    {
        "name": "code_list_workspaces",
        "description": "List all registered local workspace repositories/folders in the dashboard.",
        "inputSchema": _obj_schema({}),
    },
    {
        "name": "code_add_workspace",
        "description": "Register a local folder/repo as a workspace in the dashboard (loopback/web-add enabled servers).",
        "inputSchema": _obj_schema(
            {
                "path": {"type": "string", "description": "Absolute or local path to the folder/repository."},
                "name": {"type": "string", "description": "Optional display name for the workspace."},
            },
            required=["path"],
        ),
    },
    {
        "name": "code_remove_workspace",
        "description": "Remove a registered workspace from the dashboard by its workspace_id.",
        "inputSchema": _obj_schema(
            {"workspace_id": {"type": "string", "description": "Workspace ID from code_list_workspaces."}},
            required=["workspace_id"],
        ),
    },
    {
        "name": "code_list_files",
        "description": "List non-ignored files inside a registered workspace for @file context.",
        "inputSchema": _obj_schema(
            {
                "workspace_id": {"type": "string", "description": "Workspace ID."},
                "dir": {"type": "string", "description": "Relative subdirectory (default '.')."},
            },
            required=["workspace_id"],
        ),
    },
    {
        "name": "code_list_runs",
        "description": "List coding agent runs across all workspaces or filtered by workspace_id.",
        "inputSchema": _obj_schema(
            {"workspace_id": {"type": "string", "description": "Optional workspace_id filter."}}
        ),
    },
    {
        "name": "code_search_runs",
        "description": "Full-text search (SQLite FTS5) across persisted and active coding runs by title, prompt, reply, workspace, or branch.",
        "inputSchema": _obj_schema(
            {
                "query": {"type": "string", "description": "Search query."},
                "limit": {"type": "integer", "description": "Max results (default 20)."},
            },
            required=["query"],
        ),
    },
    {
        "name": "code_mark_read",
        "description": "Mark a run as read (clears unread sidebar badge).",
        "inputSchema": _obj_schema(
            {"run_id": {"type": "string", "description": "Run ID."}},
            required=["run_id"],
        ),
    },
    {
        "name": "code_list_memory",
        "description": "List a workspace's MEMORY.md index and saved memory topic slugs.",
        "inputSchema": _obj_schema(
            {"workspace_id": {"type": "string", "description": "Workspace ID."}},
            required=["workspace_id"],
        ),
    },
    {
        "name": "code_read_memory",
        "description": "Read a saved project memory topic markdown file.",
        "inputSchema": _obj_schema(
            {
                "workspace_id": {"type": "string", "description": "Workspace ID."},
                "topic": {"type": "string", "description": "Memory topic slug."},
            },
            required=["workspace_id", "topic"],
        ),
    },
    {
        "name": "code_save_memory",
        "description": "Save a concise reusable project note to MEMORY.md + <topic>.md.",
        "inputSchema": _obj_schema(
            {
                "workspace_id": {"type": "string", "description": "Workspace ID."},
                "topic": {"type": "string", "description": "Topic slug (e.g. testing, conventions)."},
                "summary": {"type": "string", "description": "One-line index summary."},
                "content": {"type": "string", "description": "Markdown body."},
            },
            required=["workspace_id", "topic", "summary", "content"],
        ),
    },
    {
        "name": "code_start_run",
        "description": "Start a new coding agent run inside a workspace (optionally in an isolated git worktree).",
        "inputSchema": _obj_schema(
            {
                "workspace_id": {"type": "string", "description": "Target workspace ID."},
                "prompt": {"type": "string", "description": "Coding task instruction."},
                "engine": {
                    "type": "string",
                    "description": "Engine id: praisonai, claude-code, codex-cli, gemini-cli, grok-cli, or mock.",
                },
                "model": {"type": "string", "description": "Optional model override."},
                "mode": {"type": "string", "enum": ["safe", "plan", "auto"], "description": "Execution mode."},
                "worktree": {"type": "boolean", "description": "Isolate run in a git worktree (default true)."},
                "title": {"type": "string", "description": "Optional short title for the run."},
            },
            required=["workspace_id", "prompt"],
        ),
    },
    {
        "name": "code_get_run",
        "description": "Get full run metadata and chronological event stream for a run_id.",
        "inputSchema": _obj_schema(
            {"run_id": {"type": "string", "description": "Run ID."}},
            required=["run_id"],
        ),
    },
    {
        "name": "code_get_messages",
        "description": "Read the clean, untruncated Q&A conversation transcript (user prompts and full assistant replies) for a run_id.",
        "inputSchema": _obj_schema(
            {"run_id": {"type": "string", "description": "Run ID."}},
            required=["run_id"],
        ),
    },
    {
        "name": "code_approve_plan",
        "description": "Approve a plan-mode run and switch it into execution mode (safe or auto).",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Plan-mode run ID."},
                "mode": {"type": "string", "enum": ["safe", "auto"], "description": "Execution mode (default safe)."},
                "note": {"type": "string", "description": "Optional execution instruction."},
            },
            required=["run_id"],
        ),
    },
    {
        "name": "code_send_message",
        "description": "Send a follow-up message, inline diff line comments, or approve a plan run (mode='safe').",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Run ID."},
                "text": {"type": "string", "description": "Follow-up instruction text."},
                "mode": {"type": "string", "enum": ["safe", "plan", "auto"], "description": "Optional new mode."},
                "line_comments": {
                    "type": "array",
                    "description": "Optional inline diff review comments.",
                    "items": {
                        "type": "object",
                        "properties": {
                            "path": {"type": "string"},
                            "line": {"type": "integer"},
                            "side": {"type": "string", "enum": ["old", "new"]},
                            "body": {"type": "string"},
                        },
                        "required": ["path", "body"],
                    },
                },
            },
            required=["run_id"],
        ),
    },
    {
        "name": "code_steer_run",
        "description": "Queue a mid-flight steering instruction on a currently running agent.",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Run ID."},
                "instruction": {"type": "string", "description": "Mid-flight steering instruction."},
            },
            required=["run_id", "instruction"],
        ),
    },
    {
        "name": "code_stop_run",
        "description": "Cooperatively interrupt/stop a running agent.",
        "inputSchema": _obj_schema(
            {"run_id": {"type": "string", "description": "Run ID."}},
            required=["run_id"],
        ),
    },
    {
        "name": "code_retry_run",
        "description": "Retry a failed or interrupted run using its latest prompt.",
        "inputSchema": _obj_schema(
            {"run_id": {"type": "string", "description": "Run ID."}},
            required=["run_id"],
        ),
    },
    {
        "name": "code_delete_run",
        "description": "Stop (if running) and delete a run from the dashboard.",
        "inputSchema": _obj_schema(
            {"run_id": {"type": "string", "description": "Run ID."}},
            required=["run_id"],
        ),
    },
    {
        "name": "code_get_diff",
        "description": "Get changed files, +/- line stats, and unified diff patches for a run's workspace/worktree.",
        "inputSchema": _obj_schema(
            {"run_id": {"type": "string", "description": "Run ID."}},
            required=["run_id"],
        ),
    },
    {
        "name": "code_commit_run",
        "description": "Stage and commit changes inside a run's workspace or isolated worktree.",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Run ID."},
                "message": {"type": "string", "description": "Git commit message."},
            },
            required=["run_id", "message"],
        ),
    },
    {
        "name": "code_merge_worktree",
        "description": "Merge a run's isolated git worktree branch back into the repository target branch.",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Run ID."},
                "target_branch": {"type": "string", "description": "Optional target branch override."},
            },
            required=["run_id"],
        ),
    },
    {
        "name": "code_discard_worktree",
        "description": "Discard a run's isolated git worktree and branch.",
        "inputSchema": _obj_schema(
            {"run_id": {"type": "string", "description": "Run ID."}},
            required=["run_id"],
        ),
    },
    {
        "name": "code_openship_review",
        "description": "Run OpenShip AI self-review on the run's working tree/branch.",
        "inputSchema": _obj_schema(
            {"run_id": {"type": "string", "description": "Run ID."}},
            required=["run_id"],
        ),
    },
    {
        "name": "code_openship_draft_pr",
        "description": "Create a Draft Pull Request via OpenShip (never auto-merges).",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Run ID."},
                "title": {"type": "string", "description": "Optional PR title."},
                "body": {"type": "string", "description": "Optional PR body."},
            },
            required=["run_id"],
        ),
    },
    {
        "name": "code_list_checkpoints",
        "description": "List file-level checkpoints saved for a run.",
        "inputSchema": _obj_schema(
            {"run_id": {"type": "string", "description": "Run ID."}},
            required=["run_id"],
        ),
    },
    {
        "name": "code_restore_checkpoint",
        "description": "Restore files in a run's workspace/worktree to a saved checkpoint.",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Run ID."},
                "checkpoint_id": {"type": "string", "description": "Checkpoint ID."},
            },
            required=["run_id", "checkpoint_id"],
        ),
    },
    {
        "name": "code_list_approvals",
        "description": "List Agent Inbox tool approval requests (optionally filtered by status='pending').",
        "inputSchema": _obj_schema(
            {"status": {"type": "string", "description": "Optional status filter (pending, approved, denied)."}}
        ),
    },
    {
        "name": "code_resolve_approval",
        "description": "Approve or deny a pending Agent Inbox approval request.",
        "inputSchema": _obj_schema(
            {
                "approval_id": {"type": "string", "description": "Approval ID."},
                "approved": {"type": "boolean", "description": "True to approve, false to deny."},
                "scope": {"type": "string", "enum": ["once", "always"], "description": "Approval scope (default 'once')."},
                "feedback": {"type": "string", "description": "Optional steering note."},
            },
            required=["approval_id", "approved"],
        ),
    },
    {
        "name": "code_list_queue",
        "description": "List queued follow-up messages/tasks waiting for the current run turn to finish.",
        "inputSchema": _obj_schema({"run_id": {"type": "string", "description": "Run ID."}}, required=["run_id"]),
    },
    {
        "name": "code_queue_message",
        "description": "Queue a follow-up question or task so it waits for the current turn to finish, then runs automatically FIFO.",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Run ID."},
                "text": {"type": "string", "description": "Follow-up task or question."},
            },
            required=["run_id", "text"],
        ),
    },
    {
        "name": "code_remove_queued_message",
        "description": "Remove a queued follow-up message before it executes.",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Run ID."},
                "item_id": {"type": "string", "description": "Queued item ID."},
            },
            required=["run_id", "item_id"],
        ),
    },
    {
        "name": "code_promote_queued_message",
        "description": "Promote a queued follow-up message to immediate live Steer.",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Run ID."},
                "item_id": {"type": "string", "description": "Queued item ID."},
            },
            required=["run_id", "item_id"],
        ),
    },
    {
        "name": "code_list_subagents",
        "description": "List sub-agents and live working counts for a coding run.",
        "inputSchema": _obj_schema({"run_id": {"type": "string", "description": "Parent run ID."}}, required=["run_id"]),
    },
    {
        "name": "code_spawn_subagent",
        "description": "Spawn a sub-agent inside a coding run (runs in background by default so the main agent stays unblocked; set background=false for foreground).",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Parent run ID."},
                "task": {"type": "string", "description": "Task instructions for the sub-agent."},
                "name": {"type": "string", "description": "Sub-agent role/name (e.g. 'researcher', 'reviewer')."},
                "background": {"type": "boolean", "description": "Run in background (default true) or foreground (false)."},
            },
            required=["run_id", "task"],
        ),
    },
    {
        "name": "code_send_subagent_message",
        "description": "Send a follow-up message or instruction directly to an existing sub-agent.",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Parent run ID."},
                "subagent_id": {"type": "string", "description": "Sub-agent ID."},
                "text": {"type": "string", "description": "Message text."},
                "background": {"type": "boolean", "description": "Run in background or foreground."},
            },
            required=["run_id", "subagent_id", "text"],
        ),
    },
    {
        "name": "code_cancel_subagent",
        "description": "Cancel a running background sub-agent.",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Parent run ID."},
                "subagent_id": {"type": "string", "description": "Sub-agent ID."},
            },
            required=["run_id", "subagent_id"],
        ),
    },
    {
        "name": "code_ui_control",
        "description": "Live-control the connected browser dashboard: focus a run, open 2-pane split view, switch right tab (diff/inbox/terminal), open New Run modal, or refresh.",
        "inputSchema": _obj_schema(
            {
                "run_id": {"type": "string", "description": "Focus this run in the main pane."},
                "split_run_id": {"type": "string", "description": "Open this run in the side-by-side split pane."},
                "clear_split": {"type": "boolean", "description": "Close the split pane."},
                "tab": {"type": "string", "enum": ["diff", "inbox", "terminal"], "description": "Switch right pane tab."},
                "open_new_run": {"type": "boolean", "description": "Open the New Agent Run modal."},
                "workspace_id": {"type": "string", "description": "Pre-select workspace when opening New Run modal."},
                "refresh": {"type": "boolean", "description": "Trigger live data refresh in the browser."},
            }
        ),
    },
]

MCP_RESOURCES: list[dict[str, Any]] = [
    {
        "uri": "code://status",
        "name": "Dashboard Status",
        "description": "Live aiui-code server health and summary counts.",
        "mimeType": "application/json",
    },
    {
        "uri": "code://workspaces",
        "name": "Registered Workspaces",
        "description": "All allowlisted workspaces and git branches.",
        "mimeType": "application/json",
    },
    {
        "uri": "code://runs",
        "name": "Coding Agent Runs",
        "description": "All active and historical coding runs with status and diff counts.",
        "mimeType": "application/json",
    },
    {
        "uri": "code://approvals",
        "name": "Agent Inbox Approvals",
        "description": "Pending and resolved tool approval requests.",
        "mimeType": "application/json",
    },
]


def _jsonrpc_ok(req_id: Any, result: Any) -> dict[str, Any]:
    return {"jsonrpc": "2.0", "id": req_id, "result": result}


def _jsonrpc_err(req_id: Any, code: int, message: str) -> dict[str, Any]:
    return {"jsonrpc": "2.0", "id": req_id, "error": {"code": code, "message": message}}


def validate_ui_control_payload(body: dict[str, Any]) -> dict[str, Any]:
    """Validate and sanitize a live dashboard UI control payload."""
    clean: dict[str, Any] = {}
    if body.get("run_id"):
        clean["run_id"] = str(body["run_id"]).strip()
    if body.get("split_run_id"):
        clean["split_run_id"] = str(body["split_run_id"]).strip()
    if body.get("clear_split"):
        clean["clear_split"] = True
    if body.get("tab"):
        tab = str(body["tab"]).strip().lower()
        if tab not in ALLOWED_UI_TABS:
            raise ValueError(f"Unsupported UI tab {tab!r}; expected one of {sorted(ALLOWED_UI_TABS)}")
        clean["tab"] = tab
    if body.get("open_new_run"):
        clean["open_new_run"] = True
    if body.get("workspace_id"):
        clean["workspace_id"] = str(body["workspace_id"]).strip()
    if body.get("refresh"):
        clean["refresh"] = True
    if not clean:
        raise ValueError("At least one UI control field is required (run_id, split_run_id, clear_split, tab, open_new_run, refresh)")
    return clean


class CodeMcpHandler:
    """Handles MCP JSON-RPC 2.0 requests via either a remote CodeClient or in-process service."""

    def __init__(self, dispatch: Callable[[str, dict[str, Any]], Awaitable[Any]]) -> None:
        self._dispatch = dispatch

    @classmethod
    def from_client(cls, client: CodeClient) -> CodeMcpHandler:
        async def _dispatch(name: str, args: dict[str, Any]) -> Any:
            return await asyncio.to_thread(_dispatch_client_tool, client, name, args)

        return cls(_dispatch)

    @classmethod
    def from_services(cls, svc: Any) -> CodeMcpHandler:
        async def _dispatch(name: str, args: dict[str, Any]) -> Any:
            return await _dispatch_service_tool(svc, name, args)

        return cls(_dispatch)

    async def handle_message(self, msg: dict[str, Any]) -> dict[str, Any] | None:
        if not isinstance(msg, dict):
            return _jsonrpc_err(None, -32600, "Invalid Request")
        req_id = msg.get("id")
        method = str(msg.get("method") or "")
        params = msg.get("params") if isinstance(msg.get("params"), dict) else {}

        # Notifications (no id) require no response.
        if method.startswith("notifications/"):
            return None

        if method == "initialize":
            return _jsonrpc_ok(
                req_id,
                {
                    "protocolVersion": PROTOCOL_VERSION,
                    "capabilities": {
                        "tools": {"listChanged": False},
                        "resources": {"subscribe": False, "listChanged": False},
                    },
                    "serverInfo": {"name": "aiui-code", "version": __version__},
                },
            )

        if method == "ping":
            return _jsonrpc_ok(req_id, {})

        if method == "tools/list":
            return _jsonrpc_ok(req_id, {"tools": MCP_TOOLS})

        if method == "resources/list":
            return _jsonrpc_ok(req_id, {"resources": MCP_RESOURCES})

        if method == "prompts/list":
            return _jsonrpc_ok(req_id, {"prompts": []})

        if method == "resources/read":
            uri = str(params.get("uri") or "")
            tool_for_uri = {
                "code://status": "code_status",
                "code://workspaces": "code_list_workspaces",
                "code://runs": "code_list_runs",
                "code://approvals": "code_list_approvals",
            }.get(uri)
            if not tool_for_uri:
                return _jsonrpc_err(req_id, -32602, f"Unknown resource URI: {uri!r}")
            try:
                data = await self._dispatch(tool_for_uri, {})
            except Exception as exc:
                return _jsonrpc_err(req_id, -32000, str(exc))
            return _jsonrpc_ok(
                req_id,
                {
                    "contents": [
                        {
                            "uri": uri,
                            "mimeType": "application/json",
                            "text": json.dumps(data, indent=2),
                        }
                    ]
                },
            )

        if method == "tools/call":
            tool_name = str(params.get("name") or "")
            arguments = params.get("arguments") if isinstance(params.get("arguments"), dict) else {}
            known = {t["name"] for t in MCP_TOOLS}
            if tool_name not in known:
                return _jsonrpc_err(req_id, -32602, f"Unknown tool: {tool_name!r}")
            try:
                result = await self._dispatch(tool_name, arguments)
                return _jsonrpc_ok(
                    req_id,
                    {
                        "content": [{"type": "text", "text": json.dumps(result, indent=2)}],
                        "structuredContent": result if isinstance(result, dict) else {"result": result},
                        "isError": False,
                    },
                )
            except (CodeClientError, KeyError, ValueError, RuntimeError) as exc:
                return _jsonrpc_ok(
                    req_id,
                    {
                        "content": [{"type": "text", "text": str(exc)}],
                        "isError": True,
                    },
                )

        if req_id is None:
            return None
        return _jsonrpc_err(req_id, -32601, f"Method not found: {method!r}")


def _dispatch_client_tool(client: CodeClient, name: str, args: dict[str, Any]) -> Any:
    if name == "code_status":
        return client.health()
    if name == "code_list_engines":
        return client.engines()
    if name == "code_list_workspaces":
        return client.list_workspaces()
    if name == "code_add_workspace":
        return client.add_workspace(str(args["path"]), name=args.get("name"))
    if name == "code_remove_workspace":
        return client.remove_workspace(str(args["workspace_id"]))
    if name == "code_list_files":
        return client.list_files(str(args["workspace_id"]), rel_dir=str(args.get("dir") or "."))
    if name == "code_list_runs":
        return client.list_runs(workspace_id=args.get("workspace_id"))
    if name == "code_search_runs":
        return client.search_runs(str(args["query"]), limit=int(args.get("limit") or 20))
    if name == "code_mark_read":
        return client.mark_read(str(args["run_id"]))
    if name == "code_list_memory":
        return client.list_memory(str(args["workspace_id"]))
    if name == "code_read_memory":
        return client.read_memory(str(args["workspace_id"]), str(args["topic"]))
    if name == "code_save_memory":
        return client.save_memory(
            str(args["workspace_id"]),
            str(args["topic"]),
            summary=str(args["summary"]),
            content=str(args["content"]),
        )
    if name == "code_start_run":
        return client.start_run(
            workspace_id=str(args["workspace_id"]),
            prompt=str(args["prompt"]),
            engine=str(args.get("engine") or "praisonai"),
            model=str(args.get("model") or ""),
            mode=str(args.get("mode") or "safe"),
            worktree=bool(args.get("worktree", True)),
            title=str(args.get("title") or ""),
        )
    if name == "code_get_run":
        return client.get_run(str(args["run_id"]))
    if name == "code_get_messages":
        detail = client.get_run(str(args["run_id"]))
        msgs = [
            {
                "seq": ev.get("seq"),
                "role": "user" if ev.get("type") == "message.user" else "assistant" if ev.get("type") == "message.completed" else "error",
                "content": str((ev.get("payload") or {}).get("text") or (ev.get("payload") or {}).get("error") or ""),
            }
            for ev in detail.get("events", [])
            if ev.get("type") in ("message.user", "message.completed", "run.failed")
        ]
        return {"run": detail.get("run"), "messages": msgs}
    if name == "code_approve_plan":
        return client.send_message(
            str(args["run_id"]),
            str(args.get("note") or "Plan approved. Proceed to implement the changes."),
            mode=str(args.get("mode") or "safe"),
        )
    if name == "code_send_message":
        return client.send_message(
            str(args["run_id"]),
            str(args.get("text") or ""),
            line_comments=args.get("line_comments"),
            mode=args.get("mode"),
        )
    if name == "code_steer_run":
        return client.steer(str(args["run_id"]), str(args["instruction"]))
    if name == "code_stop_run":
        return client.interrupt(str(args["run_id"]))
    if name == "code_retry_run":
        return client.retry_run(str(args["run_id"]))
    if name == "code_delete_run":
        return client.delete_run(str(args["run_id"]))
    if name == "code_get_diff":
        return client.diff(str(args["run_id"]))
    if name == "code_commit_run":
        return client.commit(str(args["run_id"]), str(args["message"]))
    if name == "code_merge_worktree":
        return client.merge_worktree(str(args["run_id"]), target_branch=args.get("target_branch"))
    if name == "code_discard_worktree":
        return client.discard_worktree(str(args["run_id"]))
    if name == "code_openship_review":
        return client.openship_review(str(args["run_id"]))
    if name == "code_openship_draft_pr":
        return client.openship_draft_pr(
            str(args["run_id"]),
            title=str(args.get("title") or ""),
            body=str(args.get("body") or ""),
        )
    if name == "code_list_checkpoints":
        return client.list_checkpoints(str(args["run_id"]))
    if name == "code_restore_checkpoint":
        return client.restore_checkpoint(str(args["run_id"]), str(args["checkpoint_id"]))
    if name == "code_list_approvals":
        return client.list_approvals(status=args.get("status"))
    if name == "code_resolve_approval":
        return client.resolve_approval(
            str(args["approval_id"]),
            approved=bool(args["approved"]),
            scope=str(args.get("scope") or "once"),
            feedback=str(args.get("feedback") or ""),
        )
    if name == "code_list_queue":
        return client.list_queue(str(args["run_id"]))
    if name == "code_queue_message":
        return client.queue_message(str(args["run_id"]), str(args["text"]), sender="mcp")
    if name == "code_remove_queued_message":
        return client.remove_queued_message(str(args["run_id"]), str(args["item_id"]))
    if name == "code_promote_queued_message":
        return client.promote_queued_message(str(args["run_id"]), str(args["item_id"]))
    if name == "code_list_subagents":
        return client.list_subagents(str(args["run_id"]))
    if name == "code_spawn_subagent":
        return client.spawn_subagent(
            str(args["run_id"]),
            str(args["task"]),
            name=str(args.get("name") or "subagent"),
            background=args.get("background") if "background" in args else None,
            sender="mcp",
        )
    if name == "code_send_subagent_message":
        return client.send_subagent_message(
            str(args["run_id"]),
            str(args["subagent_id"]),
            str(args["text"]),
            sender="mcp",
            background=args.get("background") if "background" in args else None,
        )
    if name == "code_cancel_subagent":
        return client.cancel_subagent(str(args["run_id"]), str(args["subagent_id"]))
    if name == "code_ui_control":
        return client.ui_control(
            run_id=args.get("run_id"),
            split_run_id=args.get("split_run_id"),
            clear_split=bool(args.get("clear_split", False)),
            tab=args.get("tab"),
            open_new_run=bool(args.get("open_new_run", False)),
            workspace_id=args.get("workspace_id"),
            refresh=bool(args.get("refresh", False)),
        )
    raise ValueError(f"Unsupported tool: {name!r}")


async def _dispatch_service_tool(svc: Any, name: str, args: dict[str, Any]) -> Any:
    """In-process dispatch for the embedded HTTP MCP endpoint (no loopback HTTP)."""
    from aiui_code.runner import probe_engines

    if name == "code_status":
        return {
            "status": "ok",
            "workspaces": len(svc.workspaces.list()),
            "runs": len(svc.runner.list_runs()),
            "pending_approvals": len(svc.approvals.list(status="pending")),
            "terminal_enabled": svc.pty.enabled,
        }
    if name == "code_list_engines":
        return {"engines": probe_engines()}
    if name == "code_list_workspaces":
        return {
            "workspaces": [w.to_dict() for w in svc.workspaces.list()],
            "allow_web_add": svc.workspaces.allow_web_add,
        }
    if name == "code_add_workspace":
        rec = svc.workspaces.add(str(args["path"]), name=args.get("name"), from_web=True)
        return rec.to_dict()
    if name == "code_remove_workspace":
        ws_id = str(args["workspace_id"])
        if not svc.workspaces.remove(ws_id, from_web=True):
            raise KeyError(f"Workspace not found: {ws_id!r}")
        return {"removed": True, "id": ws_id}
    if name == "code_list_files":
        ws_id = str(args["workspace_id"])
        return {"workspace_id": ws_id, "files": svc.workspaces.list_files(ws_id, rel_dir=str(args.get("dir") or "."))}
    if name == "code_list_runs":
        return {"runs": svc.runner.list_runs(workspace_id=args.get("workspace_id") or None)}
    if name == "code_search_runs":
        q = str(args["query"])
        return {"query": q, "runs": svc.runner.search_runs(q, limit=int(args.get("limit") or 20))}
    if name == "code_mark_read":
        return svc.runner.mark_read(str(args["run_id"])).to_dict()
    if name == "code_list_memory":
        ws_id = str(args["workspace_id"])
        ws = svc.workspaces.get(ws_id)
        if ws is None:
            raise KeyError(f"Workspace not found: {ws_id!r}")
        return {"workspace_id": ws_id, "index": svc.memory.load_index(ws.path), "topics": svc.memory.list_topics(ws.path)}
    if name == "code_read_memory":
        ws_id = str(args["workspace_id"])
        ws = svc.workspaces.get(ws_id)
        if ws is None:
            raise KeyError(f"Workspace not found: {ws_id!r}")
        return {"workspace_id": ws_id, "topic": str(args["topic"]), "content": svc.memory.read_topic(ws.path, str(args["topic"]))}
    if name == "code_save_memory":
        ws_id = str(args["workspace_id"])
        ws = svc.workspaces.get(ws_id)
        if ws is None:
            raise KeyError(f"Workspace not found: {ws_id!r}")
        return {
            "workspace_id": ws_id,
            **svc.memory.save_topic(ws.path, str(args["topic"]), str(args["summary"]), str(args["content"])),
        }
    if name == "code_start_run":
        rec = await svc.runner.start_run(
            workspace_id=str(args["workspace_id"]),
            prompt=str(args["prompt"]),
            engine=str(args.get("engine") or "praisonai"),
            model=str(args.get("model") or ""),
            mode=str(args.get("mode") or "safe"),
            use_worktree=bool(args.get("worktree", True)),
            title=str(args.get("title") or ""),
        )
        return rec.to_dict()
    if name == "code_get_run":
        run_id = str(args["run_id"])
        rec = svc.runner.get_run(run_id)
        if rec is None:
            raise KeyError(f"Run not found: {run_id!r}")
        return {"run": rec.to_dict(), "events": svc.events.history(run_id)}
    if name == "code_get_messages":
        run_id = str(args["run_id"])
        rec = svc.runner.get_run(run_id)
        if rec is None:
            raise KeyError(f"Run not found: {run_id!r}")
        msgs = [
            {
                "seq": ev.get("seq"),
                "role": "user" if ev.get("type") == "message.user" else "assistant" if ev.get("type") == "message.completed" else "error",
                "content": str((ev.get("payload") or {}).get("text") or (ev.get("payload") or {}).get("error") or ""),
            }
            for ev in svc.events.history(run_id)
            if ev.get("type") in ("message.user", "message.completed", "run.failed")
        ]
        return {"run": rec.to_dict(), "messages": msgs}
    if name == "code_approve_plan":
        rec = await svc.runner.send_message(
            str(args["run_id"]),
            str(args.get("note") or "Plan approved. Proceed to implement the changes."),
            mode=str(args.get("mode") or "safe"),
        )
        return rec.to_dict()
    if name == "code_send_message":
        rec = await svc.runner.send_message(
            str(args["run_id"]),
            str(args.get("text") or ""),
            line_comments=args.get("line_comments"),
            mode=args.get("mode"),
        )
        return rec.to_dict()
    if name == "code_steer_run":
        return await svc.runner.steer(str(args["run_id"]), str(args["instruction"]))
    if name == "code_stop_run":
        return await svc.runner.interrupt(str(args["run_id"]))
    if name == "code_retry_run":
        rec = await svc.runner.retry_run(str(args["run_id"]))
        return rec.to_dict()
    if name == "code_delete_run":
        run_id = str(args["run_id"])
        if not await svc.runner.delete_run(run_id):
            raise KeyError(f"Run not found: {run_id!r}")
        return {"deleted": True, "id": run_id}
    if name == "code_get_diff":
        rec = svc.runner.get_run(str(args["run_id"]))
        if rec is None:
            raise KeyError(f"Run not found: {args['run_id']!r}")
        return await svc.diffs.diff_summary(rec.cwd)
    if name == "code_commit_run":
        run_id = str(args["run_id"])
        rec = svc.runner.get_run(run_id)
        if rec is None:
            raise KeyError(f"Run not found: {run_id!r}")
        res = await svc.diffs.commit(rec.cwd, str(args["message"]))
        await svc.runner.refresh_diff(run_id)
        return res
    if name == "code_merge_worktree":
        run_id = str(args["run_id"])
        rec = svc.runner.get_run(run_id)
        if rec is None:
            raise KeyError(f"Run not found: {run_id!r}")
        if not rec.is_worktree or not rec.worktree_slug:
            raise ValueError("Run does not have an isolated worktree")
        res = await svc.worktrees.merge(
            rec.workspace_path,
            rec.worktree_slug,
            branch=rec.branch or None,
            target_branch=args.get("target_branch"),
        )
        await svc.runner.refresh_diff(run_id)
        return res
    if name == "code_discard_worktree":
        run_id = str(args["run_id"])
        rec = svc.runner.get_run(run_id)
        if rec is None:
            raise KeyError(f"Run not found: {run_id!r}")
        if not rec.is_worktree or not rec.worktree_slug:
            raise ValueError("Run does not have an isolated worktree")
        res = await svc.worktrees.discard(rec.workspace_path, rec.worktree_slug, branch=rec.branch or None)
        await svc.runner.refresh_diff(run_id)
        return res
    if name == "code_openship_review":
        rec = svc.runner.get_run(str(args["run_id"]))
        if rec is None:
            raise KeyError(f"Run not found: {args['run_id']!r}")
        return await svc.diffs.openship_review(rec.cwd)
    if name == "code_openship_draft_pr":
        rec = svc.runner.get_run(str(args["run_id"]))
        if rec is None:
            raise KeyError(f"Run not found: {args['run_id']!r}")
        return await svc.diffs.openship_draft_pr(
            rec.cwd,
            title=str(args.get("title") or rec.title),
            body=str(args.get("body") or ""),
        )
    if name == "code_list_checkpoints":
        rec = svc.runner.get_run(str(args["run_id"]))
        if rec is None:
            raise KeyError(f"Run not found: {args['run_id']!r}")
        return {"checkpoints": await svc.checkpoints.list_checkpoints(rec.cwd)}
    if name == "code_restore_checkpoint":
        run_id = str(args["run_id"])
        rec = svc.runner.get_run(run_id)
        if rec is None:
            raise KeyError(f"Run not found: {run_id!r}")
        res = await svc.checkpoints.restore(rec.cwd, str(args["checkpoint_id"]))
        await svc.runner.refresh_diff(run_id)
        return res
    if name == "code_list_approvals":
        return {"approvals": svc.approvals.list(status=args.get("status") or None)}
    if name == "code_resolve_approval":
        approval_id = str(args["approval_id"])
        rec = svc.approvals.get(approval_id)
        if rec is None:
            raise KeyError(f"Approval not found: {approval_id!r}")
        ws = svc.workspaces.get(rec.workspace_id)
        resolved = svc.approvals.resolve(
            approval_id,
            approved=bool(args["approved"]),
            scope=str(args.get("scope") or "once"),
            feedback=str(args.get("feedback") or ""),
            project_dir=ws.path if ws else None,
        )
        return resolved.to_dict()
    if name == "code_list_queue":
        return svc.runner.list_queue(str(args["run_id"]))
    if name == "code_queue_message":
        item = await svc.runner.queue_message(str(args["run_id"]), str(args["text"]), sender="mcp")
        return {"item": item.to_dict(), **svc.runner.list_queue(str(args["run_id"]))}
    if name == "code_remove_queued_message":
        run_id, item_id = str(args["run_id"]), str(args["item_id"])
        if not svc.runner.remove_queued_message(run_id, item_id):
            raise KeyError(f"Queued message not found: {item_id!r}")
        return {"removed": True, "id": item_id, **svc.runner.list_queue(run_id)}
    if name == "code_promote_queued_message":
        run_id, item_id = str(args["run_id"]), str(args["item_id"])
        res = await svc.runner.promote_queued_message(run_id, item_id)
        return {**res, **svc.runner.list_queue(run_id)}
    if name == "code_list_subagents":
        run_id = str(args["run_id"])
        rec = svc.runner.get_run(run_id)
        if rec is None:
            raise KeyError(f"Run not found: {run_id!r}")
        subs = svc.runner.list_subagents(run_id)
        return {"run_id": run_id, "subagent_mode": rec.subagent_mode, "active_subagents": rec.active_subagents, "total_subagents": len(subs), "subagents": subs}
    if name == "code_spawn_subagent":
        sub = await svc.runner.spawn_subagent(
            str(args["run_id"]),
            str(args["task"]),
            name=str(args.get("name") or "subagent"),
            background=args.get("background") if "background" in args else None,
            sender="mcp",
        )
        return {"subagent": sub.to_dict(include_messages=True)}
    if name == "code_send_subagent_message":
        sub = await svc.runner.send_subagent_message(
            str(args["run_id"]),
            str(args["subagent_id"]),
            str(args["text"]),
            sender="mcp",
            background=args.get("background") if "background" in args else None,
        )
        return {"subagent": sub.to_dict(include_messages=True)}
    if name == "code_cancel_subagent":
        sub = await svc.runner.cancel_subagent(str(args["run_id"]), str(args["subagent_id"]))
        return {"subagent": sub.to_dict(include_messages=True)}
    if name == "code_ui_control":
        clean = validate_ui_control_payload(args)
        ev = svc.events.publish("_ui", "ui.control", clean)
        return {"dispatched": True, "control": clean, "event": ev}
    raise ValueError(f"Unsupported tool: {name!r}")


def run_stdio_server(client: CodeClient) -> None:
    """Run an MCP stdio server supporting both newline-delimited and Content-Length JSON-RPC."""
    handler = CodeMcpHandler.from_client(client)
    stdin = sys.stdin.buffer
    stdout = sys.stdout.buffer

    def _read_message() -> tuple[dict[str, Any] | None, bool]:
        """Return ``(message, use_content_length_framing)`` or ``(None, False)`` on EOF."""
        while True:
            line = stdin.readline()
            if not line:
                return None, False
            stripped = line.strip()
            if not stripped:
                continue
            if stripped.startswith((b"{", b"[")):
                return json.loads(stripped.decode("utf-8")), False
            # Content-Length header framing (LSP / legacy MCP clients)
            headers: dict[str, str] = {}
            header_line = stripped.decode("ascii", errors="ignore")
            while header_line:
                if ":" in header_line:
                    k, v = header_line.split(":", 1)
                    headers[k.strip().lower()] = v.strip()
                nxt = stdin.readline()
                if not nxt:
                    return None, True
                header_line = nxt.strip().decode("ascii", errors="ignore")
            length = int(headers.get("content-length", "0"))
            if length <= 0:
                continue
            payload = stdin.read(length)
            return json.loads(payload.decode("utf-8")), True

    def _write_message(resp: dict[str, Any], framed: bool) -> None:
        encoded = json.dumps(resp).encode("utf-8")
        if framed:
            header = f"Content-Length: {len(encoded)}\r\n\r\n".encode("ascii")
            stdout.write(header + encoded)
        else:
            stdout.write(encoded + b"\n")
        stdout.flush()

    async def _loop() -> None:
        while True:
            try:
                msg, framed = _read_message()
            except ValueError as exc:
                _write_message(_jsonrpc_err(None, -32700, f"Parse error: {exc}"), False)
                continue
            if msg is None:
                break
            if isinstance(msg, list):
                replies = []
                for item in msg:
                    r = await handler.handle_message(item)
                    if r is not None:
                        replies.append(r)
                if replies:
                    _write_message(replies, framed)  # type: ignore[arg-type]
                continue
            reply = await handler.handle_message(msg)
            if reply is not None:
                _write_message(reply, framed)

    asyncio.run(_loop())


def mcp_client_config(
    *,
    url: str | None = None,
    token: str | None = None,
    transport: str = "stdio",
) -> dict[str, Any]:
    """Return ready-to-paste mcpServers JSON for Antigravity, Claude Desktop, Claude Code, Cursor."""
    base = (url or "http://127.0.0.1:8766").rstrip("/")
    if transport == "http":
        entry: dict[str, Any] = {"url": f"{base}/api/plugins/code/mcp"}
        if token:
            entry["headers"] = {"Authorization": f"Bearer {token}"}
        return {"mcpServers": {"aiui-code": entry}}

    env: dict[str, str] = {"AIUI_CODE_URL": base}
    if token:
        env["AIUI_CODE_TOKEN"] = token
    return {
        "mcpServers": {
            "aiui-code": {
                "command": "aiui-code",
                "args": ["mcp"],
                "env": env,
            }
        }
    }
