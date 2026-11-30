"""Git diff inspection, safe commits, and lazy OpenShip PR/review bridge."""

from __future__ import annotations

import asyncio
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from aiui_code.security import resolve_within_root, run_argv


@dataclass
class DiffFileSummary:
    path: str
    status: str
    additions: int
    deletions: int
    patch: str

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def _split_patches(unified: str) -> dict[str, str]:
    """Split a multi-file `git diff` string into `{relative_path: file_patch}` (handles spaces)."""
    patches: dict[str, str] = {}
    current_path = ""
    buf: list[str] = []

    def _flush() -> None:
        if current_path and buf:
            patches[current_path] = "".join(buf)

    for line in unified.splitlines(keepends=True):
        if line.startswith("diff --git "):
            _flush()
            buf = [line]
            # Fallback path extraction; refined below when +++ b/ or --- a/ is seen.
            raw = line[len("diff --git ") :].strip()
            if " b/" in raw:
                current_path = raw.rsplit(" b/", 1)[1].strip('"')
            else:
                parts = raw.split(" ")
                b_part = parts[-1] if parts else ""
                current_path = b_part[2:] if b_part.startswith("b/") else b_part
        else:
            if line.startswith("+++ "):
                raw_target = line[4:].rstrip("\r\n\t ")
                if raw_target.startswith('"') and raw_target.endswith('"'):
                    raw_target = raw_target[1:-1]
                if raw_target.startswith("b/"):
                    current_path = raw_target[2:]
            elif line.startswith("--- ") and not current_path:
                raw_src = line[4:].rstrip("\r\n\t ")
                if raw_src.startswith('"') and raw_src.endswith('"'):
                    raw_src = raw_src[1:-1]
                if raw_src.startswith("a/"):
                    current_path = raw_src[2:]
            buf.append(line)
    _flush()
    return patches


def _synthetic_untracked_patch(root: Path, rel_path: str) -> tuple[str, int]:
    """Build a unified diff patch for an untracked text file inside ``root``."""
    full = resolve_within_root(root, rel_path)
    if not full.is_file():
        return "", 0
    raw = full.read_bytes()
    if b"\x00" in raw[:4096]:
        return f"diff --git a/{rel_path} b/{rel_path}\nnew file mode 100644\nBinary files /dev/null and b/{rel_path} differ\n", 0
    text = raw.decode("utf-8", errors="replace")
    lines = text.splitlines()
    count = len(lines)
    header = (
        f"diff --git a/{rel_path} b/{rel_path}\n"
        f"new file mode 100644\n"
        f"--- /dev/null\n"
        f"+++ b/{rel_path}\n"
        f"@@ -0,0 +1,{count} @@\n"
    )
    body = "".join(f"+{ln}\n" for ln in lines)
    return header + body, count


class GitDiffService:
    """Computes live changed files, unified patches, commits, and OpenShip actions."""

    async def diff_summary(self, cwd: Path | str) -> dict[str, Any]:
        root = Path(cwd).expanduser().resolve()
        rc, inside, _ = await run_argv(["git", "rev-parse", "--is-inside-work-tree"], cwd=root)
        if rc != 0 or inside.strip().lower() != "true":
            return {"is_git": False, "branch": "", "files": [], "additions": 0, "deletions": 0}

        _, br_out, _ = await run_argv(["git", "rev-parse", "--abbrev-ref", "HEAD"], cwd=root)
        _, status_out, _ = await run_argv(["git", "-c", "core.quotePath=false", "status", "--porcelain=v1", "-uall"], cwd=root)
        _, numstat_out, _ = await run_argv(["git", "-c", "core.quotePath=false", "diff", "HEAD", "--numstat"], cwd=root)
        _, patch_out, _ = await run_argv(["git", "-c", "core.quotePath=false", "diff", "HEAD", "-U3"], cwd=root)

        # Fallback if repo has no HEAD commit yet.
        if not numstat_out and not patch_out:
            _, numstat_out, _ = await run_argv(["git", "-c", "core.quotePath=false", "diff", "--numstat"], cwd=root)
            _, patch_out, _ = await run_argv(["git", "-c", "core.quotePath=false", "diff", "-U3"], cwd=root)

        stats: dict[str, tuple[int, int]] = {}
        for line in numstat_out.splitlines():
            parts = line.split("\t")
            if len(parts) >= 3:
                adds = int(parts[0]) if parts[0].isdigit() else 0
                dels = int(parts[1]) if parts[1].isdigit() else 0
                stats[parts[2]] = (adds, dels)

        patches = _split_patches(patch_out)
        files: list[DiffFileSummary] = []
        seen: set[str] = set()

        for line in status_out.splitlines():
            if len(line) < 4:
                continue
            code = line[:2].strip() or "M"
            rel = line[3:].strip()
            if " -> " in rel:
                rel = rel.split(" -> ", 1)[1].strip()
            rel = rel.strip('"')
            if rel in seen:
                continue
            seen.add(rel)

            if code == "??":
                patch, adds = _synthetic_untracked_patch(root, rel)
                dels = 0
                st = "added"
            else:
                adds, dels = stats.get(rel, (0, 0))
                patch = patches.get(rel, "")
                st = "deleted" if "D" in code else ("added" if "A" in code else "modified")
            files.append(DiffFileSummary(path=rel, status=st, additions=adds, deletions=dels, patch=patch))

        total_adds = sum(f.additions for f in files)
        total_dels = sum(f.deletions for f in files)
        return {
            "is_git": True,
            "branch": br_out.strip(),
            "files": [f.to_dict() for f in files],
            "additions": total_adds,
            "deletions": total_dels,
        }

    async def commit(self, cwd: Path | str, message: str) -> dict[str, Any]:
        msg = (message or "").strip()
        if not msg:
            raise ValueError("Commit message must not be empty")
        root = Path(cwd).expanduser().resolve()
        rc, _, err = await run_argv(["git", "add", "-A"], cwd=root)
        if rc != 0:
            raise RuntimeError(f"git add failed: {err.strip()}")
        rc, out, err = await run_argv(["git", "commit", "-m", msg], cwd=root)
        if rc != 0:
            raise RuntimeError(f"git commit failed: {(err or out).strip()}")
        _, sha_out, _ = await run_argv(["git", "rev-parse", "--short", "HEAD"], cwd=root)
        return {"committed": True, "sha": sha_out.strip(), "output": out.strip()}

    async def openship_review(self, cwd: Path | str) -> dict[str, Any]:
        """Lazily invoke praisonai_code.ship.ui_service status + diff bundle review."""
        root = Path(cwd).expanduser().resolve()

        def _run() -> dict[str, Any]:
            try:
                from praisonai_code.ship import ui_service
            except Exception as exc:
                return {"available": False, "error": f"praisonai-code OpenShip unavailable: {exc}"}
            status = ui_service.get_repo_status(root)
            bundle = ui_service.get_diff_bundle(root)
            if isinstance(bundle, tuple) and len(bundle) >= 2:
                base_ref, file_diffs = str(bundle[0] or ""), list(bundle[1] or [])
            elif isinstance(bundle, list):
                base_ref, file_diffs = "", bundle
            else:
                base_ref, file_diffs = "", []
            return {
                "available": True,
                "branch": getattr(status, "branch", ""),
                "base_ref": base_ref,
                "dirty": getattr(status, "dirty", False),
                "changed_files": len(file_diffs),
                "files": [getattr(f, "path", str(f)) for f in file_diffs[:50]],
            }

        return await asyncio.to_thread(_run)

    async def openship_draft_pr(
        self,
        cwd: Path | str,
        *,
        title: str,
        body: str = "",
        confirm: bool = False,
    ) -> dict[str, Any]:
        """Lazily preview or create a draft PR via praisonai_code.ship.ui_service (never auto-merges)."""
        root = Path(cwd).expanduser().resolve()
        clean_title = (title or "").strip()
        if not clean_title:
            raise ValueError("Draft PR title is required")
        message = f"{clean_title}\n\n{body.strip()}" if body.strip() else clean_title

        def _run() -> dict[str, Any]:
            try:
                from praisonai_code.ship import ui_service
            except Exception as exc:
                return {"available": False, "error": f"praisonai-code OpenShip unavailable: {exc}"}
            res = ui_service.create_draft_pr(root, message=message, confirm=confirm)
            return res if isinstance(res, dict) else {"result": str(res)}

        return await asyncio.to_thread(_run)
