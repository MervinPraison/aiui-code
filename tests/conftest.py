"""Test isolation for aiui-code (prevents duplicate entry-point autoloading)."""

from __future__ import annotations

import os

os.environ["AIUI_DISABLE_PLUGIN_AUTOLOAD"] = "1"
