"""Opt-in interactive PTY terminal WebSocket service (disabled by default)."""

from __future__ import annotations

import asyncio
import fcntl
import os
import pty
import signal
import struct
import termios
from pathlib import Path

from starlette.websockets import WebSocket, WebSocketDisconnect


class PtySessionManager:
    """Spawns bounded workspace-scoped shells when `--enable-terminal` is enabled."""

    def __init__(self, *, enabled: bool = False) -> None:
        self.enabled = enabled
        self._pids: set[int] = set()

    async def attach(self, ws: WebSocket, *, cwd: Path) -> None:
        if not self.enabled:
            await ws.close(code=4403, reason="Interactive PTY terminal is disabled (start with --enable-terminal)")
            return

        await ws.accept()
        shell = os.environ.get("SHELL") or "/bin/sh"
        master_fd, slave_fd = pty.openpty()
        proc = await asyncio.create_subprocess_exec(
            shell,
            cwd=str(cwd),
            stdin=slave_fd,
            stdout=slave_fd,
            stderr=slave_fd,
            start_new_session=True,
        )
        os.close(slave_fd)
        self._pids.add(proc.pid)
        loop = asyncio.get_running_loop()
        out_q: asyncio.Queue[bytes | None] = asyncio.Queue()

        def _on_readable() -> None:
            try:
                data = os.read(master_fd, 4096)
                out_q.put_nowait(data if data else None)
            except OSError:
                out_q.put_nowait(None)

        loop.add_reader(master_fd, _on_readable)

        async def _pump_out() -> None:
            while True:
                chunk = await out_q.get()
                if chunk is None:
                    break
                await ws.send_text(chunk.decode("utf-8", errors="replace"))

        pump_task = asyncio.create_task(_pump_out())
        try:
            while True:
                msg = await ws.receive_json()
                kind = msg.get("type")
                if kind == "input":
                    data = str(msg.get("data") or "").encode("utf-8")
                    if data:
                        os.write(master_fd, data)
                elif kind == "resize":
                    rows = max(4, min(200, int(msg.get("rows") or 24)))
                    cols = max(20, min(400, int(msg.get("cols") or 80)))
                    fcntl.ioctl(master_fd, termios.TIOCSWINSZ, struct.pack("HHHH", rows, cols, 0, 0))
        except (WebSocketDisconnect, Exception):
            pass
        finally:
            loop.remove_reader(master_fd)
            pump_task.cancel()
            try:
                os.close(master_fd)
            except OSError:
                pass
            self._terminate_pid(proc.pid)
            self._pids.discard(proc.pid)

    @staticmethod
    def _terminate_pid(pid: int) -> None:
        try:
            os.killpg(pid, signal.SIGTERM)
        except OSError:
            try:
                os.kill(pid, signal.SIGTERM)
            except OSError:
                pass

    async def shutdown(self) -> None:
        for pid in list(self._pids):
            self._terminate_pid(pid)
        self._pids.clear()
