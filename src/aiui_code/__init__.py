"""aiui-code: Multi-agent coding workspace Web UI plugin for PraisonAIUI."""

from __future__ import annotations

__version__ = "0.4.1"
__all__ = ["CodePlugin", "__version__", "plugin"]


def __getattr__(name: str):
    if name in ("CodePlugin", "plugin"):
        from aiui_code.plugin import CodePlugin, plugin

        return CodePlugin if name == "CodePlugin" else plugin
    raise AttributeError(f"module 'aiui_code' has no attribute {name!r}")
