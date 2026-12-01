"""End-to-end runner, WebSocket replay, approval Inbox, steering, and inline comments tests."""

from __future__ import annotations

import asyncio
import subprocess
from pathlib import Path

import pytest

from aiui_code.routes import CodeServiceContainer
from aiui_code.runner import format_line_comments_prompt, probe_engines


def _init_repo(repo: Path) -> None:
    repo.mkdir(parents=True, exist_ok=True)
    subprocess.run(["git", "init", "-b", "main"], cwd=repo, check=True, capture_output=True)
    subprocess.run(["git", "config", "user.email", "test@praison.ai"], cwd=repo, check=True)
    subprocess.run(["git", "config", "user.name", "Praison Test"], cwd=repo, check=True)
    (repo / "hello.txt").write_text("initial\n", encoding="utf-8")
    subprocess.run(["git", "add", "-A"], cwd=repo, check=True)
    subprocess.run(["git", "commit", "-m", "init"], cwd=repo, check=True, capture_output=True)


def test_probe_engines_lists_all_five():
    ids = [e["id"] for e in probe_engines()]
    assert ids == ["praisonai", "claude-code", "codex-cli", "gemini-cli", "grok-cli"]


def test_format_line_comments_prompt():
    text = format_line_comments_prompt(
        "Please keep it concise",
        [{"path": "app.py", "line": 12, "side": "new", "body": "Rename variable x"}],
    )
    assert "`app.py:12 (new)`: Rename variable x" in text
    assert "Additional instructions: Please keep it concise" in text


@pytest.mark.asyncio
async def test_concurrent_runs_write_isolated_worktrees_and_handle_approvals(tmp_path: Path):
    repo = tmp_path / "repo"
    _init_repo(repo)
    svc = CodeServiceContainer(state_dir=tmp_path / "state")
    ws = svc.workspaces.add(repo)

    # Run 1 writes a file inside its isolated worktree
    r1 = await svc.runner.start_run(
        workspace_id=ws.id,
        prompt="Update hello [WRITE:hello.txt=from run 1]",
        engine="mock",
        use_worktree=True,
    )
    # Run 2 triggers an approval gate
    r2 = await svc.runner.start_run(
        workspace_id=ws.id,
        prompt="Run tests [APPROVAL]",
        engine="mock",
        use_worktree=True,
    )

    # Wait for run 1 to finish and run 2 to pause on approval
    for _ in range(50):
        pending = svc.approvals.list(status="pending")
        if svc.runner.get_run(r1.id).status == "completed" and len(pending) == 1:
            break
        await asyncio.sleep(0.03)

    r1_now = svc.runner.get_run(r1.id)
    assert r1_now.status == "completed"
    assert r1_now.changed_files == 1
    assert (Path(r1_now.cwd) / "hello.txt").read_text(encoding="utf-8").strip() == "from run 1"
    # Main repo still untouched
    assert (repo / "hello.txt").read_text(encoding="utf-8").strip() == "initial"

    # Approve run 2 in the Inbox
    pending = svc.approvals.list(status="pending")
    assert len(pending) == 1
    assert pending[0]["run_id"] == r2.id
    svc.approvals.resolve(pending[0]["id"], approved=True, scope="once")

    for _ in range(50):
        if svc.runner.get_run(r2.id).status == "completed":
            break
        await asyncio.sleep(0.03)
    assert svc.runner.get_run(r2.id).status == "completed"

    # Follow-up inline comment message on run 1
    await svc.runner.send_message(
        r1.id,
        "Apply review [WRITE:hello.txt=reviewed]",
        line_comments=[{"path": "hello.txt", "line": 1, "side": "new", "body": "Change text"}],
    )
    for _ in range(50):
        if svc.runner.get_run(r1.id).status == "completed" and (Path(r1_now.cwd) / "hello.txt").read_text(encoding="utf-8").strip() == "reviewed":
            break
        await asyncio.sleep(0.03)
    assert (Path(r1_now.cwd) / "hello.txt").read_text(encoding="utf-8").strip() == "reviewed"

    # Replay history preserves event sequence
    hist = svc.events.history(r1.id)
    assert len(hist) >= 4
    assert [e["seq"] for e in hist] == sorted(e["seq"] for e in hist)

    await svc.shutdown()


@pytest.mark.asyncio
async def test_plan_mode_readonly_tools_and_upgrade_to_safe(tmp_path: Path):
    from aiui_code.approvals import WebApprovalBackend
    from aiui_code.security import SecurityError

    repo = tmp_path / "repo"
    _init_repo(repo)
    svc = CodeServiceContainer(state_dir=tmp_path / "state")
    ws = svc.workspaces.add(repo)

    run = await svc.runner.start_run(
        workspace_id=ws.id,
        prompt="Draft an architecture plan",
        engine="mock",
        mode="plan",
        use_worktree=False,
    )
    for _ in range(50):
        if svc.runner.get_run(run.id).status == "completed":
            break
        await asyncio.sleep(0.02)

    backend = WebApprovalBackend(
        svc.approvals,
        run_id=run.id,
        workspace_id=ws.id,
        project_dir=ws.path,
        loop=asyncio.get_running_loop(),
    )
    plan_tools = {fn.__name__: fn for fn in svc.runner._build_workspace_tools(run, backend)}
    assert "read_workspace_file" in plan_tools
    assert "list_workspace_files" in plan_tools
    assert "write_workspace_file" not in plan_tools

    # Path traversal blocked inside workspace tool
    with pytest.raises(SecurityError):
        plan_tools["read_workspace_file"]("../outside.txt")

    # Approve Plan & Execute transitions run from plan -> safe mode
    updated = await svc.runner.send_message(
        run.id,
        "Plan approved [WRITE:hello.txt=implemented]",
        mode="safe",
    )
    assert updated.mode == "safe"
    for _ in range(50):
        if svc.runner.get_run(run.id).status == "completed" and (repo / "hello.txt").read_text(encoding="utf-8").strip() == "implemented":
            break
        await asyncio.sleep(0.02)
    assert (repo / "hello.txt").read_text(encoding="utf-8").strip() == "implemented"

    safe_tools = {fn.__name__: fn for fn in svc.runner._build_workspace_tools(updated, backend)}
    assert "write_workspace_file" in safe_tools

    await svc.shutdown()


@pytest.mark.asyncio
async def test_commit_and_worktree_merge_refresh_run_changed_files_badge(tmp_path: Path) -> None:
    """Committing or merging a worktree immediately resets run.changed_files to 0."""
    from starlette.applications import Starlette
    from starlette.routing import Mount
    from starlette.testclient import TestClient

    from aiui_code.routes import build_routes

    repo = tmp_path / "repo-refresh"
    _init_repo(repo)
    svc = CodeServiceContainer(state_dir=tmp_path / "state")
    ws = svc.workspaces.add(str(repo))
    run = await svc.runner.start_run(
        workspace_id=ws.id,
        prompt="Update hello [WRITE:hello.txt=committed]",
        engine="mock",
        mode="auto",
        use_worktree=True,
    )
    for _ in range(250):
        if svc.runner.get_run(run.id).status == "completed":
            break
        await asyncio.sleep(0.02)

    assert svc.runner.get_run(run.id).status == "completed"
    assert svc.runner.get_run(run.id).changed_files == 1

    app = Starlette(routes=[Mount("/api/plugins/code", routes=build_routes(svc))])
    with TestClient(app) as client:
        commit_resp = client.post(
            f"/api/plugins/code/runs/{run.id}/commit",
            json={"message": "feat: update hello"},
        )
        assert commit_resp.status_code == 200
        run_after_commit = client.get(f"/api/plugins/code/runs/{run.id}").json()["run"]
        assert run_after_commit["changed_files"] == 0
        assert run_after_commit["additions"] == 0
        assert run_after_commit["deletions"] == 0

        merge_resp = client.post(f"/api/plugins/code/runs/{run.id}/worktree/merge", json={})
        assert merge_resp.status_code == 200
        assert (repo / "hello.txt").read_text(encoding="utf-8").strip() == "committed"

    await svc.shutdown()


@pytest.mark.asyncio
async def test_cli_backend_passes_cwd_trusts_gemini_workspace_and_no_prompt_duplication(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """CLI backend dispatch passes rec.cwd, sets GEMINI_CLI_TRUST_WORKSPACE, and avoids duplicate first-turn prompt."""
    import sys
    from types import ModuleType, SimpleNamespace

    repo = tmp_path / "cli-repo"
    _init_repo(repo)
    svc = CodeServiceContainer(state_dir=tmp_path / "state")
    ws = svc.workspaces.add(str(repo))

    seen: dict[str, object] = {}

    class _FakeGeminiBackend:
        def __init__(self) -> None:
            self.config = SimpleNamespace(command="gemini", env={})

        async def stream(self, prompt: str, **kwargs):
            seen["prompt"] = prompt
            seen["cwd"] = kwargs.get("cwd")
            seen["trust_env"] = self.config.env.get("GEMINI_CLI_TRUST_WORKSPACE")
            yield SimpleNamespace(type="text", content="ok-from-gemini", metadata={})

    fake_root = ModuleType("praisonai_code")
    fake_pkg = ModuleType("praisonai_code.cli_backends")
    fake_reg = ModuleType("praisonai_code.cli_backends.registry")
    fake_reg.resolve_cli_backend = (
        lambda eng: _FakeGeminiBackend() if eng == "gemini-cli" else None
    )
    fake_pkg.registry = fake_reg
    fake_root.cli_backends = fake_pkg
    monkeypatch.setitem(sys.modules, "praisonai_code", fake_root)
    monkeypatch.setitem(sys.modules, "praisonai_code.cli_backends", fake_pkg)
    monkeypatch.setitem(sys.modules, "praisonai_code.cli_backends.registry", fake_reg)

    run = await svc.runner.start_run(
        workspace_id=ws.id,
        prompt="Inspect hello.txt",
        engine="gemini-cli",
        mode="safe",
        use_worktree=True,
    )
    for _ in range(150):
        if svc.runner.get_run(run.id).status in {"completed", "failed"}:
            break
        await asyncio.sleep(0.02)

    rec = svc.runner.get_run(run.id)
    assert rec.status == "completed"
    assert seen["cwd"] == rec.cwd
    assert seen["trust_env"] == "true"
    assert seen["prompt"] == "Inspect hello.txt"

    await svc.shutdown()
