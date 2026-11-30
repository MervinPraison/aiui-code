"""Lazy file-level checkpoint bridge to praisonai_code.cli.features.checkpoints."""

from __future__ import annotations

import asyncio
import inspect
from pathlib import Path
from typing import Any


async def _maybe_await(val: Any) -> Any:
    if inspect.isawaitable(val):
        return await val
    return val


class CheckpointBridge:
    """Wraps CheckpointsHandler lazily (supports both async and sync upstream methods)."""

    def _handler(self, workspace_dir: Path | str):
        try:
            from praisonai_code.cli.features.checkpoints import CheckpointsHandler
        except Exception:
            return None
        return CheckpointsHandler(workspace_dir=str(workspace_dir))

    async def save(self, workspace_dir: Path | str, message: str = "") -> dict[str, Any]:
        h = self._handler(workspace_dir)
        if h is None:
            return {"available": False, "checkpoint_id": None}
        if inspect.iscoroutinefunction(h.save):
            cp = await h.save(message or "aiui-code turn")
        else:
            cp = await _maybe_await(await asyncio.to_thread(h.save, message or "aiui-code turn"))
        if isinstance(cp, bool):
            cp_id = None
        else:
            cp_id = getattr(cp, "id", None) or (cp.get("id") if isinstance(cp, dict) else (str(cp) if cp else None))
        return {"available": True, "checkpoint_id": cp_id}

    async def list_checkpoints(self, workspace_dir: Path | str) -> list[dict[str, Any]]:
        h = self._handler(workspace_dir)
        if h is None:
            return []
        if inspect.iscoroutinefunction(h.list_checkpoints):
            items = await h.list_checkpoints() or []
        else:
            items = await _maybe_await(await asyncio.to_thread(h.list_checkpoints)) or []
        out: list[dict[str, Any]] = []
        for item in items:
            if isinstance(item, dict):
                out.append(item)
            else:
                out.append(
                    {
                        "id": str(getattr(item, "id", "")),
                        "message": str(getattr(item, "message", "")),
                        "timestamp": str(getattr(item, "timestamp", "")),
                    }
                )
        return out

    async def restore(self, workspace_dir: Path | str, checkpoint_id: str) -> dict[str, Any]:
        h = self._handler(workspace_dir)
        if h is None:
            return {"restored": False, "error": "CheckpointsHandler unavailable"}
        if inspect.iscoroutinefunction(h.restore):
            res = await h.restore(checkpoint_id)
        else:
            res = await _maybe_await(await asyncio.to_thread(h.restore, checkpoint_id))
        return {"restored": bool(res) if isinstance(res, bool) else True, "checkpoint_id": checkpoint_id}
