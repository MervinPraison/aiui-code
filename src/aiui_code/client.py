"""Zero-dependency HTTP client for controlling a live aiui-code dashboard server."""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

DEFAULT_URL = "http://127.0.0.1:8766"


class CodeClientError(RuntimeError):
    """Raised when an aiui-code dashboard API request fails."""

    def __init__(self, message: str, *, status_code: int | None = None, payload: Any = None) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.payload = payload


def resolve_base_url(url: str | None = None) -> str:
    explicit = (url or os.environ.get("AIUI_CODE_URL") or "").strip()
    if not explicit:
        try:
            from praisonaiui.live_registry import discover_live_sessions

            live = discover_live_sessions(kind="aiui-code")
            if live and live[0].get("url"):
                explicit = str(live[0]["url"]).strip()
        except Exception:
            explicit = ""
    raw = (explicit or DEFAULT_URL).rstrip("/")
    parsed = urllib.parse.urlparse(raw)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError(f"Invalid aiui-code server URL: {raw!r} (must be http:// or https://)")
    return raw


def resolve_auth_token(token: str | None = None) -> str:
    return (
        token
        or os.environ.get("AIUI_CODE_TOKEN")
        or os.environ.get("GATEWAY_AUTH_TOKEN")
        or ""
    ).strip()


class CodeClient:
    """Shared HTTP client used by both the CLI and stdio MCP server."""

    def __init__(
        self,
        base_url: str | None = None,
        *,
        token: str | None = None,
        timeout: float = 30.0,
    ) -> None:
        self.base_url = resolve_base_url(base_url)
        self.token = resolve_auth_token(token)
        self.timeout = timeout

    def _request(
        self,
        method: str,
        path: str,
        *,
        query: dict[str, Any] | None = None,
        body: dict[str, Any] | None = None,
    ) -> Any:
        url = f"{self.base_url}/api/plugins/code{path}"
        if query:
            clean_q = {k: str(v) for k, v in query.items() if v is not None and v != ""}
            if clean_q:
                url = f"{url}?{urllib.parse.urlencode(clean_q)}"

        headers = {"Accept": "application/json"}
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"

        data: bytes | None = None
        if body is not None:
            data = json.dumps(body).encode("utf-8")
            headers["Content-Type"] = "application/json"

        req = urllib.request.Request(url, data=data, headers=headers, method=method.upper())
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                raw = resp.read().decode("utf-8", errors="replace")
                return json.loads(raw) if raw.strip() else {}
        except urllib.error.HTTPError as exc:
            raw = exc.read().decode("utf-8", errors="replace")
            payload: Any = None
            msg = f"HTTP {exc.code}: {exc.reason}"
            try:
                payload = json.loads(raw)
                if isinstance(payload, dict) and payload.get("error"):
                    msg = f"HTTP {exc.code}: {payload['error']}"
            except ValueError:
                if raw.strip():
                    msg = f"HTTP {exc.code}: {raw.strip()[:240]}"
            raise CodeClientError(msg, status_code=exc.code, payload=payload) from exc
        except urllib.error.URLError as exc:
            raise CodeClientError(
                f"Cannot reach aiui-code dashboard at {self.base_url} ({exc.reason}). "
                "Start it with: aiui code serve --workspace ."
            ) from exc

    # --- Health & Engines ---
    def health(self) -> dict[str, Any]:
        return self._request("GET", "/health")

    def engines(self) -> dict[str, Any]:
        return self._request("GET", "/engines")

    # --- Workspaces ---
    def list_workspaces(self) -> dict[str, Any]:
        return self._request("GET", "/workspaces")

    def add_workspace(self, path: str, *, name: str | None = None) -> dict[str, Any]:
        payload: dict[str, Any] = {"path": path}
        if name:
            payload["name"] = name
        return self._request("POST", "/workspaces", body=payload)

    def remove_workspace(self, ws_id: str) -> dict[str, Any]:
        return self._request("DELETE", f"/workspaces/{urllib.parse.quote(ws_id, safe='')}")

    def list_files(self, ws_id: str, *, rel_dir: str = ".") -> dict[str, Any]:
        return self._request(
            "GET",
            f"/workspaces/{urllib.parse.quote(ws_id, safe='')}/files",
            query={"dir": rel_dir},
        )

    def list_memory(self, ws_id: str) -> dict[str, Any]:
        return self._request("GET", f"/workspaces/{urllib.parse.quote(ws_id, safe='')}/memory")

    def read_memory(self, ws_id: str, topic: str) -> dict[str, Any]:
        return self._request(
            "GET",
            f"/workspaces/{urllib.parse.quote(ws_id, safe='')}/memory/{urllib.parse.quote(topic, safe='')}",
        )

    def save_memory(self, ws_id: str, topic: str, *, summary: str, content: str) -> dict[str, Any]:
        return self._request(
            "PUT",
            f"/workspaces/{urllib.parse.quote(ws_id, safe='')}/memory/{urllib.parse.quote(topic, safe='')}",
            body={"summary": summary, "content": content},
        )

    def get_tool_result(self, run_id: str, seq: int) -> dict[str, Any]:
        return self._request("GET", f"/runs/{urllib.parse.quote(run_id, safe='')}/tool-results/{int(seq)}")

    # --- Runs & Live Control ---
    def list_runs(self, *, workspace_id: str | None = None, include_archived: bool = False) -> dict[str, Any]:
        q: dict[str, Any] = {"workspace_id": workspace_id}
        if include_archived:
            q["include_archived"] = "1"
        return self._request("GET", "/runs", query=q)

    def search_runs(self, query: str, *, limit: int = 20, include_archived: bool = False) -> dict[str, Any]:
        q: dict[str, Any] = {"q": query, "limit": limit}
        if include_archived:
            q["include_archived"] = "1"
        return self._request("GET", "/search", query=q)

    def mark_read(self, run_id: str, *, seq: int | None = None) -> dict[str, Any]:
        body: dict[str, Any] = {}
        if seq is not None:
            body["seq"] = seq
        return self._request("POST", f"/runs/{urllib.parse.quote(run_id, safe='')}/read", body=body)

    def update_run(
        self,
        run_id: str,
        *,
        is_pinned: bool | None = None,
        archived: bool | None = None,
        title: str | None = None,
        auto_synthesize: bool | None = None,
    ) -> dict[str, Any]:
        body: dict[str, Any] = {}
        if is_pinned is not None:
            body["is_pinned"] = is_pinned
        if archived is not None:
            body["archived"] = archived
        if title is not None:
            body["title"] = title
        if auto_synthesize is not None:
            body["auto_synthesize"] = auto_synthesize
        return self._request("PATCH", f"/runs/{urllib.parse.quote(run_id, safe='')}", body=body)

    def start_run(
        self,
        *,
        workspace_id: str,
        prompt: str,
        engine: str = "praisonai",
        model: str = "",
        mode: str = "safe",
        subagent_mode: str = "background",
        worktree: bool = True,
        title: str = "",
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            "/runs",
            body={
                "workspace_id": workspace_id,
                "prompt": prompt,
                "engine": engine,
                "model": model,
                "mode": mode,
                "subagent_mode": subagent_mode,
                "worktree": worktree,
                "title": title,
            },
        )

    def get_run(self, run_id: str) -> dict[str, Any]:
        return self._request("GET", f"/runs/{urllib.parse.quote(run_id, safe='')}")

    def delete_run(self, run_id: str) -> dict[str, Any]:
        return self._request("DELETE", f"/runs/{urllib.parse.quote(run_id, safe='')}")

    def retry_run(self, run_id: str) -> dict[str, Any]:
        return self._request("POST", f"/runs/{urllib.parse.quote(run_id, safe='')}/retry", body={})

    def send_message(
        self,
        run_id: str,
        text: str,
        *,
        line_comments: list[dict[str, Any]] | None = None,
        mode: str | None = None,
    ) -> dict[str, Any]:
        body: dict[str, Any] = {"text": text}
        if line_comments:
            body["line_comments"] = line_comments
        if mode:
            body["mode"] = mode
        return self._request("POST", f"/runs/{urllib.parse.quote(run_id, safe='')}/message", body=body)

    def steer(self, run_id: str, instruction: str) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/runs/{urllib.parse.quote(run_id, safe='')}/steer",
            body={"instruction": instruction},
        )

    def list_queue(self, run_id: str) -> dict[str, Any]:
        return self._request("GET", f"/runs/{urllib.parse.quote(run_id, safe='')}/queue")

    def queue_message(self, run_id: str, text: str, *, mode: str | None = None, sender: str = "cli") -> dict[str, Any]:
        body: dict[str, Any] = {"text": text, "sender": sender}
        if mode:
            body["mode"] = mode
        return self._request("POST", f"/runs/{urllib.parse.quote(run_id, safe='')}/queue", body=body)

    def remove_queued_message(self, run_id: str, item_id: str) -> dict[str, Any]:
        return self._request(
            "DELETE",
            f"/runs/{urllib.parse.quote(run_id, safe='')}/queue/{urllib.parse.quote(item_id, safe='')}",
        )

    def promote_queued_message(self, run_id: str, item_id: str) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/runs/{urllib.parse.quote(run_id, safe='')}/queue/{urllib.parse.quote(item_id, safe='')}/promote",
            body={},
        )

    def set_busy_mode(self, run_id: str, busy_mode: str) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/runs/{urllib.parse.quote(run_id, safe='')}/busy-mode",
            body={"busy_mode": busy_mode},
        )

    def interrupt(self, run_id: str) -> dict[str, Any]:
        return self._request("POST", f"/runs/{urllib.parse.quote(run_id, safe='')}/interrupt", body={})

    # --- Sub-agents ---
    def list_subagents(self, run_id: str) -> dict[str, Any]:
        return self._request("GET", f"/runs/{urllib.parse.quote(run_id, safe='')}/subagents")

    def spawn_subagent(
        self,
        run_id: str,
        task: str,
        *,
        name: str = "subagent",
        background: bool | None = None,
        sender: str = "cli",
    ) -> dict[str, Any]:
        body: dict[str, Any] = {"task": task, "name": name, "sender": sender}
        if background is not None:
            body["background"] = background
        return self._request("POST", f"/runs/{urllib.parse.quote(run_id, safe='')}/subagents", body=body)

    def set_subagent_mode(self, run_id: str, subagent_mode: str) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/runs/{urllib.parse.quote(run_id, safe='')}/subagents/mode",
            body={"subagent_mode": subagent_mode},
        )

    def get_subagent(self, run_id: str, sub_id: str) -> dict[str, Any]:
        return self._request(
            "GET",
            f"/runs/{urllib.parse.quote(run_id, safe='')}/subagents/{urllib.parse.quote(sub_id, safe='')}",
        )

    def send_subagent_message(
        self,
        run_id: str,
        sub_id: str,
        text: str,
        *,
        sender: str = "cli",
        background: bool | None = None,
    ) -> dict[str, Any]:
        body: dict[str, Any] = {"text": text, "sender": sender}
        if background is not None:
            body["background"] = background
        return self._request(
            "POST",
            f"/runs/{urllib.parse.quote(run_id, safe='')}/subagents/{urllib.parse.quote(sub_id, safe='')}/message",
            body=body,
        )

    def cancel_subagent(self, run_id: str, sub_id: str) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/runs/{urllib.parse.quote(run_id, safe='')}/subagents/{urllib.parse.quote(sub_id, safe='')}/cancel",
            body={},
        )

    # --- Diff, Git & OpenShip ---
    def diff(self, run_id: str) -> dict[str, Any]:
        return self._request("GET", f"/runs/{urllib.parse.quote(run_id, safe='')}/diff")

    def commit(self, run_id: str, message: str) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/runs/{urllib.parse.quote(run_id, safe='')}/commit",
            body={"message": message},
        )

    def merge_worktree(self, run_id: str, *, target_branch: str | None = None) -> dict[str, Any]:
        body = {"target_branch": target_branch} if target_branch else {}
        return self._request("POST", f"/runs/{urllib.parse.quote(run_id, safe='')}/worktree/merge", body=body)

    def discard_worktree(self, run_id: str) -> dict[str, Any]:
        return self._request("POST", f"/runs/{urllib.parse.quote(run_id, safe='')}/worktree/discard", body={})

    def openship_review(self, run_id: str) -> dict[str, Any]:
        return self._request("POST", f"/runs/{urllib.parse.quote(run_id, safe='')}/openship/review", body={})

    def openship_draft_pr(self, run_id: str, *, title: str = "", body: str = "") -> dict[str, Any]:
        return self._request(
            "POST",
            f"/runs/{urllib.parse.quote(run_id, safe='')}/openship/draft-pr",
            body={"title": title, "body": body},
        )

    # --- Checkpoints ---
    def list_checkpoints(self, run_id: str) -> dict[str, Any]:
        return self._request("GET", f"/runs/{urllib.parse.quote(run_id, safe='')}/checkpoints")

    def restore_checkpoint(self, run_id: str, cp_id: str) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/runs/{urllib.parse.quote(run_id, safe='')}/checkpoints/{urllib.parse.quote(cp_id, safe='')}/restore",
            body={},
        )

    # --- Approvals / Agent Inbox ---
    def list_approvals(self, *, status: str | None = None) -> dict[str, Any]:
        return self._request("GET", "/approvals", query={"status": status})

    def resolve_approval(
        self,
        approval_id: str,
        *,
        approved: bool,
        scope: str = "once",
        feedback: str = "",
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            f"/approvals/{urllib.parse.quote(approval_id, safe='')}/resolve",
            body={"approved": approved, "scope": scope, "feedback": feedback},
        )

    # --- Live Dashboard UI Remote Control ---
    def ui_control(
        self,
        *,
        run_id: str | None = None,
        split_run_id: str | None = None,
        clear_split: bool = False,
        tab: str | None = None,
        open_new_run: bool = False,
        workspace_id: str | None = None,
        refresh: bool = False,
    ) -> dict[str, Any]:
        body: dict[str, Any] = {}
        if run_id:
            body["run_id"] = run_id
        if split_run_id:
            body["split_run_id"] = split_run_id
        if clear_split:
            body["clear_split"] = True
        if tab:
            body["tab"] = tab
        if open_new_run:
            body["open_new_run"] = True
        if workspace_id:
            body["workspace_id"] = workspace_id
        if refresh:
            body["refresh"] = True
        return self._request("POST", "/ui/control", body=body)
