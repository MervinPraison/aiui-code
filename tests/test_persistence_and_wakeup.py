"""Tests for crash-safe persistence, FTS5 search, unread receipts, offloading, MEMORY.md & auto-wakeup."""

from __future__ import annotations

import time
from pathlib import Path

from starlette.testclient import TestClient

from aiui_code.memory import ProjectMemoryStore
from aiui_code.plugin import CodePlugin
from aiui_code.server import create_code_app


def test_persistence_survives_restart_with_fts5_search_pin_and_unread(tmp_path: Path):
    repo = tmp_path / "demo-repo"
    repo.mkdir()
    (repo / "app.py").write_text("print('hi')\n", encoding="utf-8")
    state = tmp_path / "state"

    plugin1 = CodePlugin(state_dir=state, allow_web_add=True)
    app1 = create_code_app(workspaces=[repo], host="127.0.0.1", code_plugin=plugin1)
    with TestClient(app1) as client:
        ws_id = client.get("/api/plugins/code/workspaces").json()["workspaces"][0]["id"]
        created = client.post(
            "/api/plugins/code/runs",
            json={
                "workspace_id": ws_id,
                "prompt": "Investigate OAuth PKCE redirect regression",
                "engine": "mock",
                "worktree": False,
            },
        )
        assert created.status_code == 201
        run_id = created.json()["id"]

        # Wait for completion.
        deadline = time.monotonic() + 5.0
        while time.monotonic() < deadline:
            d = client.get(f"/api/plugins/code/runs/{run_id}").json()
            if d["run"]["status"] == "completed":
                break
            time.sleep(0.05)
        assert d["run"]["unread"] is True

        # Mark read clears unread flag.
        marked = client.post(f"/api/plugins/code/runs/{run_id}/read", json={})
        assert marked.status_code == 200
        assert marked.json()["unread"] is False

        # Pin the run.
        patched = client.patch(f"/api/plugins/code/runs/{run_id}", json={"is_pinned": True})
        assert patched.status_code == 200
        assert patched.json()["is_pinned"] is True

        # FTS5 search finds the run by keyword.
        hits = client.get("/api/plugins/code/search", params={"q": "PKCE redirect"}).json()["runs"]
        assert [r["id"] for r in hits] == [run_id]

    # Simulate full server restart with a brand new CodePlugin pointing at the same state_dir!
    plugin2 = CodePlugin(state_dir=state, allow_web_add=True)
    app2 = create_code_app(workspaces=[repo], host="127.0.0.1", code_plugin=plugin2)
    with TestClient(app2) as client2:
        runs = client2.get("/api/plugins/code/runs").json()["runs"]
        assert len(runs) == 1
        assert runs[0]["id"] == run_id
        assert runs[0]["is_pinned"] is True
        assert runs[0]["unread"] is False

        # Full events.jsonl was rehydrated cleanly.
        detail = client2.get(f"/api/plugins/code/runs/{run_id}").json()
        assert len(detail["events"]) >= 4
        assert any(e["type"] == "message.completed" for e in detail["events"])

        # FTS5 search still works immediately after restart.
        hits2 = client2.get("/api/plugins/code/search", params={"q": "OAuth"}).json()["runs"]
        assert [r["id"] for r in hits2] == [run_id]


def test_tool_output_offloading_and_reactive_manager_wakeup(tmp_path: Path):
    repo = tmp_path / "wake-repo"
    repo.mkdir()
    state = tmp_path / "state"

    plugin = CodePlugin(state_dir=state, allow_web_add=True)
    app = create_code_app(workspaces=[repo], host="127.0.0.1", code_plugin=plugin)
    with TestClient(app) as client:
        ws_id = client.get("/api/plugins/code/workspaces").json()["workspaces"][0]["id"]
        created = client.post(
            "/api/plugins/code/runs",
            json={
                "workspace_id": ws_id,
                "prompt": "Audit [SUBAGENT:checker=[AUTO_WAKE] verify endpoints]",
                "engine": "mock",
                "subagent_mode": "background",
                "worktree": False,
            },
        )
        assert created.status_code == 201
        run_id = created.json()["id"]

        # Wait until background subagent finishes AND reactive manager wakeup turn finishes!
        deadline = time.monotonic() + 6.0
        detail = {}
        while time.monotonic() < deadline:
            detail = client.get(f"/api/plugins/code/runs/{run_id}").json()
            ev_types = [e["type"] for e in detail["events"]]
            if (
                "subagent.wakeup" in ev_types
                and ev_types.count("message.completed") >= 2
                and detail["run"]["status"] == "completed"
            ):
                break
            time.sleep(0.05)

        ev_types = [e["type"] for e in detail["events"]]
        assert "subagent.wakeup" in ev_types
        assert ev_types.count("message.completed") >= 2

        # Verify large tool.result (>8 KB) is automatically offloaded out-of-band to tool-results/.
        huge = "X" * 12000
        ev = plugin.services.events.publish(run_id, "tool.result", {"tool": "read_file", "output": huge})
        assert ev["payload"].get("offloaded") is True
        out_path = Path(ev["payload"]["output_path"])
        assert out_path.is_file()
        assert out_path.read_text(encoding="utf-8") == huge
        assert len(ev["payload"]["output"]) < 2000

        # Verify HTTP tool-results viewer returns the exact full offloaded output.
        fetched = client.get(f"/api/plugins/code/runs/{run_id}/tool-results/{ev['seq']}")
        assert fetched.status_code == 200
        assert fetched.json()["output"] == huge


def test_project_memory_index_and_temp_exclusion(tmp_path: Path, monkeypatch):
    # Use a non-temp path simulated via monkeypatching _is_ephemeral_path so tmp_path works in test.
    import aiui_code.memory as mem_mod

    store = ProjectMemoryStore(tmp_path / "state")
    # Real /tmp path is excluded automatically (prevents stale temp dirs).
    assert store.save_topic("/tmp/ephemeral-scratch", "test", "skip", "body")["saved"] == "false"

    monkeypatch.setattr(mem_mod, "_is_ephemeral_path", lambda _p: False)
    proj = tmp_path / "my-app"
    proj.mkdir()
    saved = store.save_topic(proj, "testing", "Run pytest -q before pushing", "Always run `pytest -q` from repo root.")
    assert saved["saved"] == "true"
    idx = store.load_index(proj)
    assert "[testing](testing.md)" in idx
    assert "Run pytest -q before pushing" in idx
    assert "pytest -q" in store.read_topic(proj, "testing")

    # Verify REST + MCP parity for workspace MEMORY.md endpoints.
    plugin = CodePlugin(state_dir=tmp_path / "state2", allow_web_add=True)
    app = create_code_app(workspaces=[proj], host="127.0.0.1", code_plugin=plugin)
    with TestClient(app) as client:
        ws_id = client.get("/api/plugins/code/workspaces").json()["workspaces"][0]["id"]
        put = client.put(
            f"/api/plugins/code/workspaces/{ws_id}/memory/conventions",
            json={"summary": "Use ruff before commit", "content": "Always run ruff check src/ tests/."},
        )
        assert put.status_code == 200
        assert put.json()["saved"] == "true"

        listed = client.get(f"/api/plugins/code/workspaces/{ws_id}/memory").json()
        assert "conventions" in listed["topics"]
        assert "Use ruff before commit" in listed["index"]

        got = client.get(f"/api/plugins/code/workspaces/{ws_id}/memory/conventions").json()
        assert "ruff check" in got["content"]

        # MCP parity: code_list_memory
        mcp = client.post(
            "/api/plugins/code/mcp",
            json={"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "code_list_memory", "arguments": {"workspace_id": ws_id}}},
        ).json()
        assert mcp["result"]["isError"] is False
        assert "conventions" in mcp["result"]["structuredContent"]["topics"]


def test_pin_preserves_updated_at_and_binary_files_filtered(tmp_path: Path):
    repo = tmp_path / "repo"
    repo.mkdir()
    (repo / "knowledge.db").write_bytes(b"SQLite format 3\x00")
    (repo / "logo.png").write_bytes(b"\x89PNG\r\n")
    (repo / "notes.md").write_text("# Notes\n", encoding="utf-8")

    state_dir = tmp_path / "state_meta"
    plugin = CodePlugin(state_dir=state_dir, allow_web_add=True)
    app = create_code_app(workspaces=[repo], host="127.0.0.1", code_plugin=plugin)
    with TestClient(app) as client:
        ws_id = client.get("/api/plugins/code/workspaces").json()["workspaces"][0]["id"]
        files = client.get(f"/api/plugins/code/workspaces/{ws_id}/files").json()["files"]
        names = {f["name"] for f in files}
        assert "notes.md" in names
        assert "knowledge.db" not in names
        assert "logo.png" not in names

        created = client.post(
            "/api/plugins/code/runs",
            json={"workspace_id": ws_id, "prompt": "Check metadata timestamp", "engine": "mock", "worktree": False},
        ).json()
        run_id = created["id"]
        for _ in range(40):
            cur = client.get(f"/api/plugins/code/runs/{run_id}").json()["run"]
            if cur["status"] in {"completed", "failed"}:
                break
            time.sleep(0.05)
        before_ts = client.get(f"/api/plugins/code/runs/{run_id}").json()["run"]["updated_at"]
        time.sleep(0.02)
        patched = client.patch(f"/api/plugins/code/runs/{run_id}", json={"is_pinned": True}).json()
        assert patched["is_pinned"] is True
        assert patched["updated_at"] == before_ts

        # Punctuation-only search must not return unrelated runs.
        assert client.get("/api/plugins/code/search", params={"q": "???"}).json()["runs"] == []


def test_frozen_memory_snapshot_per_run_preserves_prompt_cache(tmp_path: Path, monkeypatch):
    import aiui_code.memory as mem_mod

    monkeypatch.setattr(mem_mod, "_is_ephemeral_path", lambda _p: False)
    repo = tmp_path / "repo"
    repo.mkdir()
    (repo / "app.py").write_text("print('ok')\n", encoding="utf-8")
    plugin = CodePlugin(state_dir=tmp_path / "state_snap", allow_web_add=True)
    app = create_code_app(workspaces=[repo], host="127.0.0.1", code_plugin=plugin)
    with TestClient(app) as client:
        ws_id = client.get("/api/plugins/code/workspaces").json()["workspaces"][0]["id"]
        client.put(
            f"/api/plugins/code/workspaces/{ws_id}/memory/build",
            json={"summary": "Initial build note", "content": "Use pytest"},
        )
        run1 = client.post(
            "/api/plugins/code/runs",
            json={"workspace_id": ws_id, "prompt": "First task", "engine": "mock", "worktree": False},
        ).json()
        rec1 = plugin.services.runner.get_run(run1["id"])
        assert rec1 is not None
        snap_before = plugin.services.runner._get_memory_snapshot(rec1)
        assert "Initial build note" in snap_before

        # Mid-run save writes to disk immediately, but active run keeps its frozen snapshot.
        client.put(
            f"/api/plugins/code/workspaces/{ws_id}/memory/deploy",
            json={"summary": "Mid-run deploy note", "content": "Use twine"},
        )
        assert plugin.services.runner._get_memory_snapshot(rec1) == snap_before
        assert "Mid-run deploy note" not in plugin.services.runner._get_memory_snapshot(rec1)

        # New run sees the freshly saved memory on startup.
        run2 = client.post(
            "/api/plugins/code/runs",
            json={"workspace_id": ws_id, "prompt": "Second task", "engine": "mock", "worktree": False},
        ).json()
        rec2 = plugin.services.runner.get_run(run2["id"])
        assert rec2 is not None
        snap_new = plugin.services.runner._get_memory_snapshot(rec2)
        assert "Mid-run deploy note" in snap_new
        assert "memory_snapshot" not in rec2.to_dict()
