"""PraisonAIUI entry-point plugin (`praisonaiui.plugins`: `code = aiui_code.plugin:plugin`)."""

from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from praisonaiui.plugin_registry import LayoutSpec, NavGroupSpec, SettingsField, SettingsSectionSpec

from aiui_code import __version__
from aiui_code.routes import CodeServiceContainer, build_routes

_STATIC = Path(__file__).parent / "static"


class CodePlugin:
    """Standalone multi-agent coding workspace plugin for PraisonAIUI."""

    name = "code"
    version = __version__
    sdk = 1

    def __init__(
        self,
        *,
        state_dir: Path | None = None,
        allow_web_add: bool = True,
        enable_terminal: bool = False,
    ) -> None:
        self.services = CodeServiceContainer(
            state_dir=state_dir,
            allow_web_add=allow_web_add,
            enable_terminal=enable_terminal,
        )

    def pages(self) -> list[dict[str, Any]]:
        return [
            {
                "id": "code",
                "title": "Code",
                "kind": "react",
                "module": f"code-{__version__}.js",
                "icon": "terminal",
                "group": "Code",
                "order": 150,
                "layout": "full-bleed",
                "description": "Multi-agent coding workspaces, isolated worktrees, diff review, and approvals",
            }
        ]

    def nav_groups(self) -> list[NavGroupSpec]:
        return [NavGroupSpec(name="Code", order=150)]

    def layouts(self) -> list[LayoutSpec]:
        return [
            LayoutSpec(
                id="code",
                title="PraisonAI Code",
                description="Full-bleed multi-agent coding workspace frame without duplicate sidebar.",
                order=10,
                module=f"code-{__version__}.js",
                css=f"code-{__version__}.css",
                home="code",
                primary=("code",),
            )
        ]

    def settings(self) -> list[SettingsSectionSpec]:
        return [
            SettingsSectionSpec(
                id="workspace",
                title="PraisonAI Code",
                description="Defaults for coding agent runs and worktree isolation.",
                fields=(
                    SettingsField(
                        key="default_engine",
                        label="Default engine",
                        type="select",
                        default="praisonai",
                        options=(
                            {"value": "praisonai", "label": "PraisonAI Agent"},
                            {"value": "claude-code", "label": "Claude Code CLI"},
                            {"value": "codex-cli", "label": "OpenAI Codex CLI"},
                            {"value": "gemini-cli", "label": "Gemini CLI"},
                            {"value": "grok-cli", "label": "Grok CLI"},
                        ),
                    ),
                    SettingsField(
                        key="default_worktree",
                        label="Isolate runs in git worktrees",
                        type="boolean",
                        default=True,
                    ),
                ),
            )
        ]

    def routes(self):
        return build_routes(self.services)

    def static_dir(self) -> Path:
        return _STATIC

    @asynccontextmanager
    async def lifespan(self, app: Any):
        try:
            yield
        finally:
            await self.services.shutdown()

    def cli_commands(self):
        from aiui_code.server import build_cli

        return build_cli(self)


plugin = CodePlugin()
