"""Full CLI parity commands for controlling a running aiui-code dashboard and MCP server."""

# ruff: noqa: UP045 — Optional[...] is required for Typer 0.9-0.12 runtime type inspection.

from __future__ import annotations

import json
import time
from typing import Any, Optional

import typer

from aiui_code.client import CodeClient, CodeClientError


def _make_client(url: Optional[str], token: Optional[str]) -> CodeClient:
    try:
        return CodeClient(base_url=url, token=token)
    except ValueError as exc:
        typer.echo(f"Error: {exc}", err=True)
        raise typer.Exit(1) from exc


def _emit(data: Any, as_json: bool, summary: str | None = None) -> None:
    if as_json or summary is None:
        typer.echo(json.dumps(data, indent=2))
    else:
        typer.echo(summary)


def _run_or_exit(fn):
    try:
        return fn()
    except CodeClientError as exc:
        typer.echo(f"Error: {exc}", err=True)
        raise typer.Exit(1) from exc


def _parse_comment(spec: str) -> dict[str, Any]:
    """Parse ``path:line:body`` or ``path:body`` into an inline diff comment dict."""
    parts = spec.split(":", 2)
    if len(parts) == 3 and parts[1].isdigit():
        return {"path": parts[0].strip(), "line": int(parts[1]), "side": "new", "body": parts[2].strip()}
    if len(parts) >= 2:
        return {"path": parts[0].strip(), "side": "new", "body": ":".join(parts[1:]).strip()}
    raise typer.BadParameter(f"Invalid --comment {spec!r}; expected 'path:line:comment'")


def attach_control_commands(cli: typer.Typer) -> None:
    """Register full dashboard control + MCP subcommands on the `aiui code` / `aiui-code` CLI."""

    url_opt = typer.Option(None, "--url", envvar="AIUI_CODE_URL", help="Dashboard URL (default: http://127.0.0.1:8766).")
    token_opt = typer.Option(None, "--token", envvar="AIUI_CODE_TOKEN", help="Bearer auth token if server requires auth.")
    json_opt = typer.Option(False, "--json", help="Emit raw JSON output.")

    @cli.command()
    def status(url: Optional[str] = url_opt, token: Optional[str] = token_opt, as_json: bool = json_opt) -> None:
        """Show live dashboard status (workspaces, runs, pending approvals, terminal)."""
        client = _make_client(url, token)
        data = _run_or_exit(client.health)
        summary = (
            f"status={data.get('status')}  workspaces={data.get('workspaces')}  "
            f"runs={data.get('runs')}  pending_approvals={data.get('pending_approvals')}  "
            f"terminal={'on' if data.get('terminal_enabled') else 'off'}"
        )
        _emit(data, as_json, summary)

    # --- Workspaces ---
    ws_app = typer.Typer(help="Manage workspaces registered in the live dashboard.", add_completion=False)
    cli.add_typer(ws_app, name="workspaces")

    @ws_app.command("list")
    def ws_list(url: Optional[str] = url_opt, token: Optional[str] = token_opt, as_json: bool = json_opt) -> None:
        """List registered workspaces."""
        client = _make_client(url, token)
        data = _run_or_exit(client.list_workspaces)
        lines = [
            f"{w['id']}  {w['name']}  ({w.get('branch') or 'no-git'})  {w['path']}"
            for w in data.get("workspaces", [])
        ]
        _emit(data, as_json, "\n".join(lines) or "(no workspaces)")

    @ws_app.command("add")
    def ws_add(
        path: str = typer.Argument(..., help="Directory path to register."),
        name: Optional[str] = typer.Option(None, "--name", help="Optional display name."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Add a local workspace folder to the dashboard."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.add_workspace(path, name=name))
        _emit(data, as_json, f"Added workspace {data['id']} ({data['name']} → {data['path']})")

    @ws_app.command("remove")
    def ws_remove(
        workspace_id: str = typer.Argument(..., help="Workspace ID to remove."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Remove a workspace from the dashboard."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.remove_workspace(workspace_id))
        _emit(data, as_json, f"Removed workspace {workspace_id}")

    @ws_app.command("files")
    def ws_files(
        workspace_id: str = typer.Argument(..., help="Workspace ID."),
        rel_dir: str = typer.Option(".", "--dir", help="Relative subdirectory."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """List non-ignored files in a workspace."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.list_files(workspace_id, rel_dir=rel_dir))
        lines = [f["path"] for f in data.get("files", [])]
        _emit(data, as_json, "\n".join(lines) or "(no files)")

    # --- Runs ---
    runs_app = typer.Typer(help="Start, inspect, message, steer, stop, and watch coding runs.", add_completion=False)
    cli.add_typer(runs_app, name="runs")

    @runs_app.command("list")
    def runs_list(
        workspace_id: Optional[str] = typer.Option(None, "--workspace", "-w", help="Filter by workspace ID."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """List active and past runs."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.list_runs(workspace_id=workspace_id))
        lines = [
            f"{r['id']}  [{r['status']}]  {r['engine']}/{r['mode']}  "
            f"+{r.get('additions', 0)}/-{r.get('deletions', 0)}  {r['title']}"
            for r in data.get("runs", [])
        ]
        _emit(data, as_json, "\n".join(lines) or "(no runs)")

    @runs_app.command("start")
    def runs_start(
        workspace_id: str = typer.Argument(..., help="Workspace ID."),
        prompt: str = typer.Argument(..., help="Task prompt for the coding agent."),
        engine: str = typer.Option("praisonai", "--engine", "-e", help="Engine (praisonai, claude-code, codex-cli, gemini-cli, grok-cli, mock)."),
        model: str = typer.Option("", "--model", "-m", help="Optional model override."),
        mode: str = typer.Option("safe", "--mode", help="Execution mode: safe, plan, or auto."),
        worktree: bool = typer.Option(True, "--worktree/--no-worktree", help="Isolate run in a git worktree."),
        title: str = typer.Option("", "--title", help="Optional run title."),
        focus: bool = typer.Option(False, "--focus", help="Focus the newly started run in the open browser dashboard."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Start a new coding agent run in the dashboard."""
        client = _make_client(url, token)
        data = _run_or_exit(
            lambda: client.start_run(
                workspace_id=workspace_id,
                prompt=prompt,
                engine=engine,
                model=model,
                mode=mode,
                worktree=worktree,
                title=title,
            )
        )
        if focus and data.get("id"):
            _run_or_exit(lambda: client.ui_control(run_id=data["id"]))
        _emit(data, as_json, f"Started {data['id']} ({data['engine']}/{data['mode']}, branch={data.get('branch') or '-'})")

    def _extract_messages(events: list[dict[str, Any]]) -> list[dict[str, Any]]:
        msgs: list[dict[str, Any]] = []
        for ev in events:
            etype = ev.get("type", "")
            payload = ev.get("payload") or {}
            if etype == "message.user":
                msgs.append({"seq": ev.get("seq"), "role": "user", "content": str(payload.get("text") or "")})
            elif etype == "message.completed":
                msgs.append({"seq": ev.get("seq"), "role": "assistant", "content": str(payload.get("text") or "")})
            elif etype == "run.failed":
                msgs.append({"seq": ev.get("seq"), "role": "error", "content": str(payload.get("error") or "")})
        return msgs

    def _wait_for_run(client: CodeClient, run_id: str, timeout: float = 300.0) -> dict[str, Any]:
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            data = _run_or_exit(lambda: client.get_run(run_id))
            status = str((data.get("run") or {}).get("status") or "")
            if status in {"completed", "failed", "interrupted"}:
                return data
            time.sleep(0.4)
        return _run_or_exit(lambda: client.get_run(run_id))

    @runs_app.command("show")
    @runs_app.command("get")
    def runs_show(
        run_id: str = typer.Argument(..., help="Run ID."),
        full: bool = typer.Option(False, "--full", help="Do not truncate event payloads."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Show run details and event history (alias: get)."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.get_run(run_id))
        run = data.get("run", {})
        events = data.get("events", [])
        lines = [
            f"{run.get('id')} [{run.get('status')}] {run.get('engine')}/{run.get('mode')} branch={run.get('branch') or '-'}",
            f"cwd: {run.get('cwd')}",
            f"diff: {run.get('changed_files', 0)} files (+{run.get('additions', 0)}/-{run.get('deletions', 0)})",
            f"events: {len(events)}",
        ]
        shown = events if full else events[-10:]
        for ev in shown:
            raw = json.dumps(ev.get("payload", {}))
            lines.append(f"  #{ev.get('seq')} {ev.get('type')}: {raw if full else raw[:140]}")
        _emit(data, as_json, "\n".join(lines))

    @runs_app.command("messages")
    def runs_messages(
        run_id: str = typer.Argument(..., help="Run ID."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Print the full untruncated Q&A conversation transcript for a run."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.get_run(run_id))
        run = data.get("run", {})
        msgs = _extract_messages(data.get("events", []))
        if as_json:
            _emit({"run_id": run_id, "status": run.get("status"), "mode": run.get("mode"), "messages": msgs}, True)
            return
        if not msgs:
            typer.echo(f"No messages yet for {run_id} ({run.get('status')}).")
            return
        blocks = [f"[{m['role'].upper()} #{m['seq']}]\n{m['content']}" for m in msgs]
        typer.echo("\n\n".join(blocks))

    @runs_app.command("message")
    @runs_app.command("send")
    def runs_message(
        run_id: str = typer.Argument(..., help="Run ID."),
        text: str = typer.Argument("", help="Follow-up message text."),
        mode: Optional[str] = typer.Option(None, "--mode", help="Optionally switch run mode (e.g. safe to execute a plan)."),
        wait: bool = typer.Option(False, "--wait", "-w", help="Wait for the agent reply and print it."),
        comment: Optional[list[str]] = typer.Option(
            None,
            "--comment",
            "-c",
            help="Inline diff comment as 'path:line:body' (repeatable).",
        ),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Send a follow-up message or inline diff review comments to a run (alias: send)."""
        client = _make_client(url, token)
        parsed = [_parse_comment(c) for c in (comment or [])]
        data = _run_or_exit(lambda: client.send_message(run_id, text, line_comments=parsed or None, mode=mode))
        if wait:
            detail = _wait_for_run(client, run_id)
            msgs = _extract_messages(detail.get("events", []))
            last_reply = next((m["content"] for m in reversed(msgs) if m["role"] == "assistant"), "")
            _emit(
                {"run": detail.get("run"), "reply": last_reply, "messages": msgs},
                as_json,
                last_reply or f"Run {run_id} finished ({(detail.get('run') or {}).get('status')})",
            )
            return
        _emit(data, as_json, f"Sent message to {data['id']} (status={data['status']}, mode={data['mode']})")

    @runs_app.command("approve-plan")
    def runs_approve_plan(
        run_id: str = typer.Argument(..., help="Plan-mode run ID to approve and execute."),
        note: str = typer.Option(
            "Plan approved. Proceed to implement the changes.",
            "--note",
            help="Optional instruction to send alongside approval.",
        ),
        mode: str = typer.Option("safe", "--mode", help="Execution mode after approval: safe or auto."),
        wait: bool = typer.Option(False, "--wait", "-w", help="Wait for execution to finish and print reply."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Approve a completed plan run and execute it (CLI parity with 'Approve Plan & Execute')."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.send_message(run_id, note, mode=mode))
        if wait:
            detail = _wait_for_run(client, run_id)
            msgs = _extract_messages(detail.get("events", []))
            last_reply = next((m["content"] for m in reversed(msgs) if m["role"] == "assistant"), "")
            _emit({"run": detail.get("run"), "reply": last_reply}, as_json, last_reply or f"Executed {run_id}")
            return
        _emit(data, as_json, f"Approved plan {data['id']} (status={data['status']}, mode={data['mode']})")

    @runs_app.command("steer")
    def runs_steer(
        run_id: str = typer.Argument(..., help="Run ID."),
        instruction: str = typer.Argument(..., help="Mid-flight steering instruction."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Queue a mid-flight steering instruction on a running agent."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.steer(run_id, instruction))
        _emit(data, as_json, f"Steered {run_id} (queued={data.get('queued')})")

    @runs_app.command("stop")
    def runs_stop(
        run_id: str = typer.Argument(..., help="Run ID."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Interrupt/stop a running agent."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.interrupt(run_id))
        _emit(data, as_json, f"Interrupted {run_id}")

    @runs_app.command("retry")
    def runs_retry(
        run_id: str = typer.Argument(..., help="Run ID to retry."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Retry a failed or interrupted run."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.retry_run(run_id))
        _emit(data, as_json, f"Retrying {data['id']} (status={data['status']})")

    @runs_app.command("delete")
    def runs_delete(
        run_id: str = typer.Argument(..., help="Run ID to delete."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Delete a run from the dashboard."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.delete_run(run_id))
        _emit(data, as_json, f"Deleted run {run_id}")

    @runs_app.command("queue")
    def runs_queue(
        run_id: str = typer.Argument(..., help="Run ID."),
        message: Optional[str] = typer.Argument(None, help="Optional follow-up task/question to queue."),
        remove: Optional[str] = typer.Option(None, "--remove", help="Remove a queued item ID."),
        promote: Optional[str] = typer.Option(None, "--promote", help="Promote a queued item ID to live Steer."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """List, enqueue, remove, or promote follow-up queued tasks for a run."""
        client = _make_client(url, token)
        if remove:
            data = _run_or_exit(lambda: client.remove_queued_message(run_id, remove))
            _emit(data, as_json, f"Removed queued item {remove} ({data.get('queued_count', 0)} left)")
            return
        if promote:
            data = _run_or_exit(lambda: client.promote_queued_message(run_id, promote))
            _emit(data, as_json, f"Promoted {promote} to Steer ({data.get('queued_count', 0)} left)")
            return
        if message:
            data = _run_or_exit(lambda: client.queue_message(run_id, message))
            _emit(data, as_json, f"Queued follow-up {data.get('item', {}).get('id')} ({data.get('queued_count', 0)} queued)")
            return
        data = _run_or_exit(lambda: client.list_queue(run_id))
        lines = [f"busy_mode={data.get('busy_mode')}  queued={data.get('queued_count', 0)}"]
        for item in data.get("queued", []):
            lines.append(f"  {item['id']}  {item['text'][:80]}")
        _emit(data, as_json, "\n".join(lines))

    @runs_app.command("busy-mode")
    def runs_busy_mode(
        run_id: str = typer.Argument(..., help="Run ID."),
        busy_mode: str = typer.Argument(..., help="Mid-flight delivery mode: steer or queue."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Switch mid-flight message behavior between steer (live) and queue (wait for completion)."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.set_busy_mode(run_id, busy_mode))
        _emit(data, as_json, f"Set {run_id} busy_mode={data.get('busy_mode')}")

    @runs_app.command("watch")
    def runs_watch(
        run_id: str = typer.Argument(..., help="Run ID to tail until terminal state."),
        poll_interval: float = typer.Option(0.5, "--interval", help="Polling interval in seconds."),
        timeout: float = typer.Option(300.0, "--timeout", help="Max seconds to wait."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
    ) -> None:
        """Stream run events to the terminal until the run finishes."""
        client = _make_client(url, token)
        seen_seq = 0
        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            data = _run_or_exit(lambda: client.get_run(run_id))
            for ev in data.get("events", []):
                seq = int(ev.get("seq", 0))
                if seq > seen_seq:
                    seen_seq = seq
                    typer.echo(f"[#{seq} {ev.get('type')}] {json.dumps(ev.get('payload', {}))}")
            run_status = str(data.get("run", {}).get("status") or "")
            if run_status in {"completed", "failed", "interrupted"}:
                if run_status == "failed":
                    raise typer.Exit(1)
                return
            time.sleep(max(0.1, poll_interval))
        typer.echo(f"Timed out waiting for {run_id}", err=True)
        raise typer.Exit(1)

    # --- Diff, Git & OpenShip ---
    @cli.command()
    def diff(
        run_id: str = typer.Argument(..., help="Run ID."),
        patch: bool = typer.Option(False, "--patch", "-p", help="Print full unified patch text."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Show changed files and unified diffs for a run."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.diff(run_id))
        if as_json:
            _emit(data, True)
            return
        lines = [f"branch={data.get('branch') or '-'}  +{data.get('additions', 0)}/-{data.get('deletions', 0)}"]
        for f in data.get("files", []):
            lines.append(f"  {f['path']} (+{f.get('additions', 0)}/-{f.get('deletions', 0)})")
            if patch and f.get("patch"):
                lines.append(f["patch"])
        typer.echo("\n".join(lines))

    @cli.command()
    def commit(
        run_id: str = typer.Argument(..., help="Run ID."),
        message: str = typer.Option(..., "--message", "-m", help="Commit message."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Commit changes in a run's workspace/worktree."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.commit(run_id, message))
        _emit(data, as_json, f"Committed {data.get('sha')} in {run_id}")

    @cli.command()
    def merge(
        run_id: str = typer.Argument(..., help="Run ID."),
        target: Optional[str] = typer.Option(None, "--target", help="Optional target branch."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Merge a run's isolated worktree branch back into its repo."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.merge_worktree(run_id, target_branch=target))
        _emit(data, as_json, f"Merged worktree branch {data.get('branch')}")

    @cli.command()
    def discard(
        run_id: str = typer.Argument(..., help="Run ID."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Discard a run's isolated worktree."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.discard_worktree(run_id))
        _emit(data, as_json, f"Discarded worktree for {run_id}")

    @cli.command()
    def review(
        run_id: str = typer.Argument(..., help="Run ID."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Run OpenShip self-review for a run."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.openship_review(run_id))
        _emit(data, True if as_json else False, json.dumps(data, indent=2))

    @cli.command("draft-pr")
    def draft_pr(
        run_id: str = typer.Argument(..., help="Run ID."),
        title: str = typer.Option("", "--title", help="PR title."),
        body: str = typer.Option("", "--body", help="PR body."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Create an OpenShip Draft PR for a run (never auto-merges)."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.openship_draft_pr(run_id, title=title, body=body))
        _emit(data, as_json, json.dumps(data, indent=2))

    # --- Sub-agents ---
    sub_app = typer.Typer(help="Spawn, inspect, message, and cancel background/foreground sub-agents.", add_completion=False)
    cli.add_typer(sub_app, name="subagents")

    @sub_app.command("list")
    def sub_list(
        run_id: str = typer.Argument(..., help="Parent Run ID."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """List sub-agents and live working count for a run."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.list_subagents(run_id))
        subs = data.get("subagents", [])
        lines = [f"mode={data.get('subagent_mode')}  active={data.get('active_subagents', 0)}/{len(subs)}"]
        for s in subs:
            lines.append(f"  {s['id']}  [{s['status']}] ({s['mode']})  {s['name']}: {s['task'][:60]}")
        _emit(data, as_json, "\n".join(lines))

    @sub_app.command("spawn")
    def sub_spawn(
        run_id: str = typer.Argument(..., help="Parent Run ID."),
        task: str = typer.Argument(..., help="Task for the sub-agent."),
        name: str = typer.Option("subagent", "--name", "-n", help="Sub-agent role/name."),
        background: Optional[bool] = typer.Option(None, "--background/--foreground", help="Override background (default) or foreground mode."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Spawn a sub-agent inside an existing run (background by default)."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.spawn_subagent(run_id, task, name=name, background=background))
        sub = data.get("subagent", {})
        _emit(data, as_json, f"Spawned sub-agent {sub.get('id')} ({sub.get('name')}, {sub.get('mode')}, status={sub.get('status')})")

    @sub_app.command("send")
    def sub_send(
        run_id: str = typer.Argument(..., help="Parent Run ID."),
        sub_id: str = typer.Argument(..., help="Sub-agent ID."),
        message: str = typer.Argument(..., help="Follow-up message or instruction."),
        background: Optional[bool] = typer.Option(None, "--background/--foreground", help="Run in background or foreground."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Send a direct follow-up message to a sub-agent."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.send_subagent_message(run_id, sub_id, message, background=background))
        sub = data.get("subagent", {})
        _emit(data, as_json, f"Sent message to {sub.get('id')} (status={sub.get('status')})")

    @sub_app.command("cancel")
    def sub_cancel(
        run_id: str = typer.Argument(..., help="Parent Run ID."),
        sub_id: str = typer.Argument(..., help="Sub-agent ID."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Cancel a running background sub-agent."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.cancel_subagent(run_id, sub_id))
        sub = data.get("subagent", {})
        _emit(data, as_json, f"Sub-agent {sub.get('id')} status={sub.get('status')}")

    @sub_app.command("mode")
    def sub_mode(
        run_id: str = typer.Argument(..., help="Parent Run ID."),
        mode: str = typer.Argument(..., help="Sub-agent mode: background or foreground."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Switch a run's sub-agent execution mode between background (default) and foreground."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.set_subagent_mode(run_id, mode))
        _emit(data, as_json, f"Set {run_id} subagent_mode={data.get('subagent_mode')}")

    # --- Checkpoints ---
    cp_app = typer.Typer(help="List and restore file-level checkpoints.", add_completion=False)
    cli.add_typer(cp_app, name="checkpoints")

    @cp_app.command("list")
    def cp_list(
        run_id: str = typer.Argument(..., help="Run ID."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """List saved checkpoints for a run."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.list_checkpoints(run_id))
        lines = [f"{c['id']}  {c.get('message', '')}" for c in data.get("checkpoints", [])]
        _emit(data, as_json, "\n".join(lines) or "(no checkpoints)")

    @cp_app.command("restore")
    def cp_restore(
        run_id: str = typer.Argument(..., help="Run ID."),
        checkpoint_id: str = typer.Argument(..., help="Checkpoint ID."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Restore workspace/worktree files to a saved checkpoint."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.restore_checkpoint(run_id, checkpoint_id))
        _emit(data, as_json, f"Restored checkpoint {checkpoint_id} on {run_id}")

    # --- Approvals / Agent Inbox ---
    apr_app = typer.Typer(help="Inspect and resolve Agent Inbox approval requests.", add_completion=False)
    cli.add_typer(apr_app, name="approvals")

    @apr_app.command("list")
    def apr_list(
        status_filter: Optional[str] = typer.Option(None, "--status", help="Filter by status (pending, approved, denied)."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """List approval requests in the Agent Inbox."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.list_approvals(status=status_filter))
        lines = [
            f"{a['id']}  [{a['status']}]  {a['risk_level']}  {a['tool_name']}  (run={a['run_id']})"
            for a in data.get("approvals", [])
        ]
        _emit(data, as_json, "\n".join(lines) or "(no approvals)")

    @apr_app.command("approve")
    def apr_approve(
        approval_id: str = typer.Argument(..., help="Approval ID."),
        always: bool = typer.Option(False, "--always", help="Persist narrow allow rule outside the repo."),
        feedback: str = typer.Option("", "--feedback", help="Optional note."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Approve a pending Agent Inbox request."""
        client = _make_client(url, token)
        scope = "always" if always else "once"
        data = _run_or_exit(lambda: client.resolve_approval(approval_id, approved=True, scope=scope, feedback=feedback))
        _emit(data, as_json, f"Approved {approval_id} (scope={scope})")

    @apr_app.command("deny")
    def apr_deny(
        approval_id: str = typer.Argument(..., help="Approval ID."),
        feedback: str = typer.Option("", "--feedback", help="Optional steering note."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Deny a pending Agent Inbox request."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.resolve_approval(approval_id, approved=False, scope="once", feedback=feedback))
        _emit(data, as_json, f"Denied {approval_id}")

    # --- Live Dashboard UI Remote Control ---
    @cli.command("ui")
    def ui_control_cmd(
        run: Optional[str] = typer.Option(None, "--run", help="Focus run ID in the main pane."),
        split: Optional[str] = typer.Option(None, "--split", help="Open run ID in side-by-side split pane."),
        clear_split: bool = typer.Option(False, "--clear-split", help="Close side-by-side split pane."),
        tab: Optional[str] = typer.Option(None, "--tab", help="Switch right pane tab: diff, inbox, or terminal."),
        new_run: bool = typer.Option(False, "--new-run", help="Open the New Agent Run modal."),
        workspace: Optional[str] = typer.Option(None, "--workspace", "-w", help="Pre-select workspace ID for --new-run."),
        refresh: bool = typer.Option(False, "--refresh", help="Trigger live data refresh in the browser."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Control the live open browser dashboard from the CLI."""
        client = _make_client(url, token)
        data = _run_or_exit(
            lambda: client.ui_control(
                run_id=run,
                split_run_id=split,
                clear_split=clear_split,
                tab=tab,
                open_new_run=new_run,
                workspace_id=workspace,
                refresh=refresh,
            )
        )
        _emit(data, as_json, f"Dispatched live UI control: {json.dumps(data.get('control', {}))}")

    @cli.command("search")
    def search_cmd(
        query: str = typer.Argument(..., help="Full-text search query across all runs."),
        limit: int = typer.Option(20, "--limit", "-n", help="Maximum runs to return."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Full-text search (SQLite FTS5) across active and persisted coding runs."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.search_runs(query, limit=limit))
        lines = [
            f"{r['id']}  [{r.get('status')}]  {r.get('workspace_name')}  {r.get('title')}"
            for r in data.get("runs", [])
        ]
        _emit(data, as_json, "\n".join(lines) or "(no matching runs)")

    # --- Project Memory (MEMORY.md) ---
    mem_app = typer.Typer(help="Inspect and update per-workspace MEMORY.md index & topic notes.", add_completion=False)
    cli.add_typer(mem_app, name="memory")

    @mem_app.command("list")
    def mem_list(
        workspace_id: str = typer.Argument(..., help="Workspace ID."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Show a workspace's MEMORY.md index and saved topics."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.list_memory(workspace_id))
        _emit(data, as_json, data.get("index") or "(no project memory yet)")

    @mem_app.command("read")
    def mem_read(
        workspace_id: str = typer.Argument(..., help="Workspace ID."),
        topic: str = typer.Argument(..., help="Memory topic slug."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Read a saved project memory topic."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.read_memory(workspace_id, topic))
        _emit(data, as_json, data.get("content") or "")

    @mem_app.command("save")
    def mem_save(
        workspace_id: str = typer.Argument(..., help="Workspace ID."),
        topic: str = typer.Argument(..., help="Memory topic slug (e.g. testing, architecture)."),
        summary: str = typer.Option(..., "--summary", "-s", help="One-line summary for MEMORY.md."),
        content: str = typer.Option(..., "--content", "-c", help="Markdown body for the topic file."),
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        as_json: bool = json_opt,
    ) -> None:
        """Save or update a workspace memory topic and refresh MEMORY.md."""
        client = _make_client(url, token)
        data = _run_or_exit(lambda: client.save_memory(workspace_id, topic, summary=summary, content=content))
        _emit(data, as_json, f"Saved memory topic {data.get('topic')} ({data.get('path') or data.get('reason')})")

    # --- MCP Server (stdio) & Client Config ---
    @cli.command()
    def mcp(
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
    ) -> None:
        """Start the MCP stdio server so external agents can control the live dashboard."""
        from aiui_code.mcp_server import run_stdio_server

        client = _make_client(url, token)
        run_stdio_server(client)

    @cli.command("mcp-config")
    def mcp_config_cmd(
        url: Optional[str] = url_opt,
        token: Optional[str] = token_opt,
        transport: str = typer.Option("stdio", "--transport", help="Transport: stdio or http."),
    ) -> None:
        """Print ready-to-paste MCP client config JSON (Antigravity, Claude, Cursor, Codex)."""
        from aiui_code.mcp_server import mcp_client_config

        if transport not in {"stdio", "http"}:
            raise typer.BadParameter("transport must be 'stdio' or 'http'")
        typer.echo(json.dumps(mcp_client_config(url=url, token=token, transport=transport), indent=2))
