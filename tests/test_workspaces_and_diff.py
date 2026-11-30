"""Integration tests for WorkspaceRegistry, WorktreeService, and GitDiffService."""

from __future__ import annotations

import subprocess
from pathlib import Path

import pytest

from aiui_code.git_diff import GitDiffService
from aiui_code.workspaces import WorkspaceRegistry
from aiui_code.worktrees import WorktreeService


def _init_git_repo(repo: Path) -> None:
    repo.mkdir(parents=True, exist_ok=True)
    subprocess.run(["git", "init", "-b", "main"], cwd=repo, check=True, capture_output=True)
    subprocess.run(["git", "config", "user.email", "test@praison.ai"], cwd=repo, check=True)
    subprocess.run(["git", "config", "user.name", "Praison Test"], cwd=repo, check=True)
    (repo / "app.py").write_text("def greet():\n    return 'hello'\n", encoding="utf-8")
    subprocess.run(["git", "add", "-A"], cwd=repo, check=True)
    subprocess.run(["git", "commit", "-m", "initial"], cwd=repo, check=True, capture_output=True)


@pytest.mark.asyncio
async def test_worktree_diff_commit_merge_and_discard(tmp_path: Path):
    repo = tmp_path / "sample-repo"
    _init_git_repo(repo)

    reg = WorkspaceRegistry(state_dir=tmp_path / "state")
    ws = reg.add(repo)
    assert ws.is_git is True
    assert ws.branch == "main"
    assert any(f["path"] == "app.py" for f in reg.list_files(ws.id))

    wt_svc = WorktreeService()
    wt = await wt_svc.create(repo, "run-feature-1")
    assert wt.is_worktree is True
    wt_path = Path(wt.path)
    assert wt_path.is_dir()

    # Edit file inside isolated worktree; main repo stays untouched
    (wt_path / "app.py").write_text("def greet():\n    return 'hello world'\n", encoding="utf-8")
    (wt_path / "notes.md").write_text("# Notes\n", encoding="utf-8")
    assert "hello world" not in (repo / "app.py").read_text(encoding="utf-8")

    diff_svc = GitDiffService()
    summary = await diff_svc.diff_summary(wt_path)
    assert summary["is_git"] is True
    paths = {f["path"] for f in summary["files"]}
    assert paths == {"app.py", "notes.md"}
    assert summary["additions"] >= 2
    assert summary["deletions"] >= 1

    # Commit inside worktree and merge back into main
    commit_res = await diff_svc.commit(wt_path, "feat: greet world")
    assert commit_res["committed"] is True and commit_res["sha"]

    merge_res = await wt_svc.merge(repo, "run-feature-1")
    assert merge_res["merged"] is True
    assert "hello world" in (repo / "app.py").read_text(encoding="utf-8")

    # Discard cleans up worktree directory
    discard_res = await wt_svc.discard(repo, "run-feature-1")
    assert discard_res["discarded"] is True
    assert not wt_path.exists()


@pytest.mark.asyncio
async def test_non_git_workspace_degrades_safely(tmp_path: Path):
    plain = tmp_path / "plain-dir"
    plain.mkdir()
    (plain / "readme.txt").write_text("hi\n", encoding="utf-8")

    wt_svc = WorktreeService()
    wt = await wt_svc.create(plain, "run-plain")
    assert wt.is_worktree is False
    assert Path(wt.path) == plain.resolve()

    diff = await GitDiffService().diff_summary(plain)
    assert diff["is_git"] is False
    assert diff["files"] == []


@pytest.mark.asyncio
async def test_diff_handles_nested_untracked_dirs_and_spaces_in_filenames(tmp_path: Path):
    repo = tmp_path / "edge-repo"
    _init_git_repo(repo)
    spaced = repo / "my file.py"
    spaced.write_text("x = 1\n", encoding="utf-8")
    subprocess.run(["git", "add", "-A"], cwd=repo, check=True)
    subprocess.run(["git", "commit", "-m", "add spaced"], cwd=repo, check=True, capture_output=True)

    # Modify file with spaces AND add untracked file inside a brand-new directory
    spaced.write_text("x = 2\ny = 3\n", encoding="utf-8")
    nested = repo / "new_pkg" / "module.py"
    nested.parent.mkdir(parents=True)
    nested.write_text("def run():\n    return 42\n", encoding="utf-8")

    diff_svc = GitDiffService()
    summary = await diff_svc.diff_summary(repo)
    by_path = {f["path"]: f for f in summary["files"]}
    assert "my file.py" in by_path
    assert "x = 2" in by_path["my file.py"]["patch"]
    assert "new_pkg/module.py" in by_path
    assert by_path["new_pkg/module.py"]["additions"] == 2
    assert "+def run():" in by_path["new_pkg/module.py"]["patch"]

    review = await diff_svc.openship_review(repo)
    if review.get("available"):
        assert review["branch"] == "main"
        assert isinstance(review["changed_files"], int)
