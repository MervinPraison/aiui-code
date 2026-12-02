"""Standalone shell host (`create_code_app`) and `aiui code serve` CLI."""

from __future__ import annotations

import os
from collections.abc import Sequence
from pathlib import Path

from praisonaiui.plugin_registry import get_plugin_registry
from praisonaiui.shell_app import create_shell_app, shell_csp_header

from aiui_code.plugin import CodePlugin
from aiui_code.plugin import plugin as default_plugin
from aiui_code.security import enforce_bind_security, is_loopback_host


def create_code_app(
    *,
    workspaces: Sequence[str | Path] = (),
    host: str = "127.0.0.1",
    require_auth: bool = False,
    enable_terminal: bool = False,
    allow_web_add: bool | None = None,
    state_dir: Path | None = None,
    code_plugin: CodePlugin | None = None,
):
    """Build a focused PraisonAIUI shell hosting only the `aiui-code` workspace plugin."""
    enforce_bind_security(host, require_auth=require_auth)
    loopback = is_loopback_host(host)
    web_add = loopback if allow_web_add is None else allow_web_add

    inst = code_plugin or CodePlugin(
        state_dir=state_dir,
        allow_web_add=web_add,
        enable_terminal=enable_terminal,
    )
    inst.services.workspaces.allow_web_add = web_add
    inst.services.pty.enabled = enable_terminal

    for ws in workspaces:
        inst.services.workspaces.add(ws, from_web=False)

    def _csp(html: str, _hashes: tuple[str, ...]) -> str:
        return shell_csp_header(
            html,
            extra={"connect-src": ("'self'", "ws:", "wss:")},
        )

    import inspect

    if "autoload_plugins" in inspect.signature(create_shell_app).parameters:
        return create_shell_app(
            config={
                "site": {"title": "PraisonAI Code"},
                "layout": {"default": "code"},
            },
            plugins=[inst],
            require_auth=require_auth,
            csp=_csp,
            autoload_plugins=False,
        )

    prev_autoload = os.environ.get("AIUI_DISABLE_PLUGIN_AUTOLOAD")
    os.environ["AIUI_DISABLE_PLUGIN_AUTOLOAD"] = "1"
    try:
        # Fallback for older aiui wheels without create_shell_app(autoload_plugins=False).
        get_plugin_registry().reset()
        return create_shell_app(
            config={
                "site": {"title": "PraisonAI Code"},
                "layout": {"default": "code"},
            },
            plugins=[inst],
            require_auth=require_auth,
            csp=_csp,
        )
    finally:
        if prev_autoload is None:
            os.environ.pop("AIUI_DISABLE_PLUGIN_AUTOLOAD", None)
        else:
            os.environ["AIUI_DISABLE_PLUGIN_AUTOLOAD"] = prev_autoload


def build_cli(code_plugin: CodePlugin | None = None):
    """Return the Typer CLI exposed as `aiui code ...` and `aiui-code ...`."""
    import typer

    cli = typer.Typer(help="PraisonAI Code Web UI (multi-agent coding workspace)", add_completion=False)

    @cli.command()
    def serve(
        workspace: list[Path] = typer.Option(
            None,
            "--workspace",
            "-w",
            help="Workspace folder(s) to register on startup (repeatable; defaults to current directory).",
        ),
        host: str = typer.Option("127.0.0.1", "--host", help="Bind host (non-loopback requires token auth)."),
        port: int = typer.Option(8766, "--port", "-p", help="Port to listen on."),
        require_auth: bool = typer.Option(False, "--require-auth", help="Enforce bearer-token auth."),
        enable_terminal: bool = typer.Option(
            False,
            "--enable-terminal",
            help="Opt-in interactive PTY WebSocket terminal (disabled by default).",
        ),
    ) -> None:
        """Start the focused PraisonAI Code Web UI server."""
        import uvicorn

        roots = list(workspace) if workspace else [Path.cwd()]
        app = create_code_app(
            workspaces=roots,
            host=host,
            require_auth=require_auth,
            enable_terminal=enable_terminal,
            code_plugin=code_plugin,
        )
        live_reg = None
        try:
            from praisonaiui.live_registry import LiveSessionRegistry

            live_reg = LiveSessionRegistry()
            live_reg.register(
                kind="aiui-code",
                url=f"http://{host}:{port}",
                mcp_url=f"http://{host}:{port}/api/plugins/code/mcp",
                workspaces=[str(p.expanduser().resolve()) for p in roots],
                status="running",
            )
        except Exception:
            live_reg = None
        typer.echo(f"PraisonAI Code Web UI → http://{host}:{port}/code")
        try:
            uvicorn.run(app, host=host, port=port)
        finally:
            if live_reg is not None:
                live_reg.unregister()

    @cli.command()
    def engines() -> None:
        """List detected coding engines (PraisonAI, Claude Code, Codex, Gemini, Grok)."""
        from aiui_code.runner import probe_engines

        for eng in probe_engines():
            mark = "✓" if eng["available"] else "✗"
            typer.echo(f"{mark} {eng['id']:<12} {eng['label']}")

    from aiui_code.cli_control import attach_control_commands

    attach_control_commands(cli)
    return cli


def main() -> None:
    build_cli(default_plugin)()
