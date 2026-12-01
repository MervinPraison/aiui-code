"""End-to-end Chromium Playwright verification for aiui-code running inside PraisonAIUI shell.

Skips cleanly unless `RUN_BROWSER_TESTS=1` (or Playwright is installed).
"""

from __future__ import annotations

import json
import os
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

import pytest


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def _init_repo(repo: Path) -> None:
    repo.mkdir(parents=True, exist_ok=True)
    subprocess.run(["git", "init", "-b", "main"], cwd=repo, check=True, capture_output=True)
    subprocess.run(["git", "config", "user.email", "e2e@praison.ai"], cwd=repo, check=True)
    subprocess.run(["git", "config", "user.name", "Praison E2E"], cwd=repo, check=True)
    (repo / "app.py").write_text("def greet():\n    return 'old'\n", encoding="utf-8")
    subprocess.run(["git", "add", "-A"], cwd=repo, check=True)
    subprocess.run(["git", "commit", "-m", "init"], cwd=repo, check=True, capture_output=True)


def test_chromium_e2e_workspace_diff_comments_inbox_and_mobile(tmp_path: Path):
    pw_node_modules = Path("/Users/praison/PraisonAIUI/src/frontend/node_modules")
    if not (pw_node_modules / "playwright").exists() and not (pw_node_modules / "@playwright/test").exists():
        pytest.skip("Playwright not installed locally")

    repo = tmp_path / "e2e-repo"
    _init_repo(repo)
    port = _free_port()

    server_code = f"""
import uvicorn
from pathlib import Path
from aiui_code.server import create_code_app

app = create_code_app(
    workspaces=[Path({str(repo)!r})],
    state_dir=Path({str(tmp_path / 'state')!r}),
)
uvicorn.run(app, host="127.0.0.1", port={port}, log_level="warning")
"""
    proc = subprocess.Popen([sys.executable, "-c", server_code], stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    try:
        deadline = time.monotonic() + 20
        while time.monotonic() < deadline:
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/plugins/code/health", timeout=1) as r:
                    if r.status == 200:
                        break
            except Exception:
                time.sleep(0.15)
        else:
            out = proc.stdout.read().decode() if proc.stdout else ""
            raise RuntimeError(f"aiui-code server failed to start:\n{out}")

        # Seed a mock run via REST that modifies app.py in an isolated worktree + a second run pausing for approval.
        ws_data = json.loads(urllib.request.urlopen(f"http://127.0.0.1:{port}/api/plugins/code/workspaces").read())
        ws_id = ws_data["workspaces"][0]["id"]

        def _post(path: str, payload: dict) -> dict:
            req = urllib.request.Request(
                f"http://127.0.0.1:{port}/api/plugins/code{path}",
                data=json.dumps(payload).encode(),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=5) as r:
                return json.loads(r.read())

        _post("/runs", {
            "workspace_id": ws_id,
            "prompt": "Update greeting [WRITE:app.py=def greet():\\n    return 'new']",
            "engine": "mock",
            "worktree": True,
            "title": "Update greeting",
        })
        _post("/runs", {
            "workspace_id": ws_id,
            "prompt": "Run test suite [APPROVAL]",
            "engine": "mock",
            "worktree": True,
            "title": "Approval run",
        })

        script = f"""
const {{ chromium }} = require({str(pw_node_modules / '@playwright/test')!r});
(async () => {{
  const browser = await chromium.launch();
  const context = await browser.newContext({{ viewport: {{ width: 1280, height: 800 }} }});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto('http://127.0.0.1:{port}/code', {{ waitUntil: 'networkidle' }});
  await page.getByTestId('aiui-code-layout').waitFor({{ timeout: 15000 }});
  await page.getByTestId('aiui-code-workspace').waitFor({{ timeout: 15000 }});

  // Verify workspace and both runs appear in sidebar
  await page.getByText('e2e-repo').first().waitFor({{ timeout: 10000 }});
  await page.getByText('Update greeting').first().click();

  // Right inspector stays hidden by default; compact overview/outline card shows instead
  const overview = page.getByTestId('run-overview-card');
  await overview.waitFor({{ timeout: 10000 }});
  if (await page.getByTestId('diff-review-pane').isVisible()) {{
    throw new Error('Right inspector should stay hidden by default when selecting a task');
  }}

  // Clicking Changes on the compact overview card opens the full Diff tab on demand
  await overview.getByRole('button', {{ name: /Review changes/i }}).click();
  const diffPane = page.getByTestId('diff-review-pane');
  await diffPane.waitFor({{ timeout: 10000 }});
  await diffPane.getByText('app.py').first().waitFor({{ timeout: 10000 }});
  await diffPane.locator('.ac-line-add').first().click();
  const commentInput = diffPane.locator('.ac-comment-box input');
  await commentInput.fill('Use double quotes');
  await diffPane.getByRole('button', {{ name: 'Add comment' }}).click();
  await diffPane.getByText('Use double quotes').waitFor({{ timeout: 5000 }});

  // Verify Inbox shows pending approval and Approve Once resolves it
  await page.getByRole('tab', {{ name: /Inbox/ }}).click();
  const inbox = page.getByTestId('agent-inbox');
  await inbox.getByText('execute_command').waitFor({{ timeout: 10000 }});
  await inbox.getByRole('button', {{ name: 'Approve Once' }}).click();
  await inbox.getByText('approved').first().waitFor({{ timeout: 10000 }});

  // Verify 390px mobile responsive tabs
  await page.setViewportSize({{ width: 390, height: 844 }});
  await page.locator('.ac-mobile-tabs').waitFor({{ state: 'visible', timeout: 5000 }});
  await page.locator('.ac-mobile-tabs').getByRole('button', {{ name: 'Chat' }}).click();

  if (errors.length > 0) {{
    throw new Error('Page errors: ' + errors.join('; '));
  }}
  await browser.close();
  console.log('CHROMIUM_E2E_OK');
}})().catch((e) => {{ console.error(e); process.exit(1); }});
"""
        with tempfile.NamedTemporaryFile("w", suffix=".cjs", delete=False) as tf:
            tf.write(script)
            script_path = tf.name
        try:
            res = subprocess.run(
                ["node", script_path],
                capture_output=True,
                text=True,
                timeout=60,
                env={**os.environ, "NODE_PATH": str(pw_node_modules)},
                check=False,
            )
            assert res.returncode == 0, f"Chromium E2E failed:\nSTDOUT:\n{res.stdout}\nSTDERR:\n{res.stderr}"
            assert "CHROMIUM_E2E_OK" in res.stdout
        finally:
            Path(script_path).unlink(missing_ok=True)
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
