"""Git worktree provisioning backed lazily by praisonaiagents.GitWorktreeAdapter."""

from __future__ import annotations

import asyncio
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from aiui_code.security import SecurityError, resolve_within_root, run_argv, validate_slug


@dataclass
class WorktreeInfo:
    slug: str
    branch: str
    path: str
    is_worktree: bool

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def _try_adapter(root: Path):
    """Lazily instantiate praisonaiagents GitWorktreeAdapter if installed."""
    try:
        from praisonaiagents.workspace.adapters.git_worktree import GitWorktreeAdapter

        adapter = GitWorktreeAdapter(root, branch_prefix="praisonai")
        return adapter if getattr(adapter, "available", False) else None
    except Exception:
        return None


class WorktreeService:
    """Provisions, merges, and cleans up per-run isolated git worktrees."""

    async def create(self, repo_root: Path | str, slug: str) -> WorktreeInfo:
        safe_slug = validate_slug(slug, field="worktree slug")
        root = Path(repo_root).expanduser().resolve()

        # Verify git repo cleanly; non-git folders degrade safely to direct workspace path.
        rc, out, _ = await run_argv(["git", "rev-parse", "--is-inside-work-tree"], cwd=root)
        if rc != 0 or out.strip().lower() != "true":
            return WorktreeInfo(slug=safe_slug, branch="", path=str(root), is_worktree=False)

        adapter = _try_adapter(root)
        if adapter is not None:
            wt_path = await asyncio.to_thread(adapter.create, safe_slug)
            resolved_wt = resolve_within_root(root, wt_path)
            self._mark_no_spotlight(resolved_wt.parent)
            _, br_out, _ = await run_argv(["git", "rev-parse", "--abbrev-ref", "HEAD"], cwd=resolved_wt)
            return WorktreeInfo(
                slug=safe_slug,
                branch=br_out.strip() or f"praisonai/{safe_slug}",
                path=str(resolved_wt),
                is_worktree=True,
            )

        # Clean fallback when praisonaiagents is not installed.
        wt_dir = resolve_within_root(root, Path(".praisonai") / "worktrees" / safe_slug)
        wt_dir.parent.mkdir(parents=True, exist_ok=True)
        self._mark_no_spotlight(wt_dir.parent)
        branch = f"praisonai/{safe_slug}"
        if not wt_dir.exists():
            rc, _, err = await run_argv(
                ["git", "worktree", "add", "-b", branch, str(wt_dir), "HEAD"],
                cwd=root,
            )
            if rc != 0:
                raise RuntimeError(f"git worktree add failed: {err.strip()}")
        return WorktreeInfo(slug=safe_slug, branch=branch, path=str(wt_dir), is_worktree=True)

    @staticmethod
    def _mark_no_spotlight(directory: Path) -> None:
        """Drop ``.metadata_never_index`` so macOS Spotlight skips ephemeral git worktrees."""
        try:
            marker = directory / ".metadata_never_index"
            if directory.is_dir() and not marker.exists():
                marker.write_text("", encoding="utf-8")
        except OSError:
            pass

    async def discard(
        self,
        repo_root: Path | str,
        slug: str,
        *,
        branch: str | None = None,
        delete_branch: bool = True,
    ) -> dict[str, Any]:
        safe_slug = validate_slug(slug, field="worktree slug")
        root = Path(repo_root).expanduser().resolve()
        adapter = _try_adapter(root)
        wt_dir = (
            resolve_within_root(root, adapter.path(safe_slug))
            if adapter is not None
            else resolve_within_root(root, Path(".praisonai") / "worktrees" / safe_slug)
        )
        resolved_branch = branch or ""
        if not resolved_branch and wt_dir.exists():
            _, br_out, _ = await run_argv(["git", "rev-parse", "--abbrev-ref", "HEAD"], cwd=wt_dir)
            resolved_branch = br_out.strip()
        if not resolved_branch:
            resolved_branch = f"praisonai/{safe_slug}"

        if adapter is not None and wt_dir.exists():
            await asyncio.to_thread(adapter.remove, safe_slug)
        elif wt_dir.exists():
            await run_argv(["git", "worktree", "remove", "--force", str(wt_dir)], cwd=root)

        if delete_branch and resolved_branch:
            await run_argv(["git", "branch", "-D", resolved_branch], cwd=root)
        return {"discarded": True, "slug": safe_slug, "branch": resolved_branch}

    async def merge(
        self,
        repo_root: Path | str,
        slug: str,
        *,
        branch: str | None = None,
        target_branch: str | None = None,
    ) -> dict[str, Any]:
        """Merge a committed worktree branch into the repo's current (or target) branch."""
        safe_slug = validate_slug(slug, field="worktree slug")
        root = Path(repo_root).expanduser().resolve()
        resolved_branch = (branch or "").strip()
        if not resolved_branch:
            adapter = _try_adapter(root)
            wt_dir = (
                resolve_within_root(root, adapter.path(safe_slug))
                if adapter is not None
                else resolve_within_root(root, Path(".praisonai") / "worktrees" / safe_slug)
            )
            if wt_dir.exists():
                _, br_out, _ = await run_argv(["git", "rev-parse", "--abbrev-ref", "HEAD"], cwd=wt_dir)
                resolved_branch = br_out.strip()
        if not resolved_branch:
            resolved_branch = f"praisonai/{safe_slug}"

        if target_branch:
            safe_target = validate_slug(target_branch, field="target_branch")
            rc, _, err = await run_argv(["git", "checkout", safe_target], cwd=root)
            if rc != 0:
                raise SecurityError(f"Could not checkout {safe_target}: {err.strip()}")

        rc, out, err = await run_argv(["git", "merge", "--no-edit", resolved_branch], cwd=root)
        if rc != 0:
            raise RuntimeError(f"Merge failed: {(err or out).strip()}")
        return {"merged": True, "branch": resolved_branch, "output": out.strip()}
