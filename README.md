# `aiui-code` — PraisonAI Code Web UI Plugin

Standalone multi-agent coding workspace Web UI plugin for [PraisonAIUI (`aiui`)](https://ui.praison.ai). Plugs dynamically into `PraisonAIUI` via Python entry points (`praisonaiui.plugins`) with **zero UI code in `praisonaiagents` or `praisonai-code`** and **zero coding-domain bloat in `aiui`**.

## Features

- **Workspaces → Parallel Agent Runs:** Register multiple local folders/repos, launch concurrent runs, and `Cmd/Ctrl`-click a second run for **2-pane split comparison**.
- **Isolated Git Worktrees:** Automatic per-run `.praisonai/worktrees/<slug>` isolation (backed lazily by `praisonaiagents.GitWorktreeAdapter`) with one-click **Commit**, **Merge Worktree**, and **Discard**.
- **Live Diff Review + Inline Line Comments:** Unified & side-by-side split diff viewer; click any line to attach inline review comments and press **`Cmd/Ctrl+Enter`** to send structured `file:line` feedback directly back to the agent.
- **Unified Agent Inbox & Per-Agent Approvals:** Per-agent `WebApprovalBackend` prevents concurrent runs from colliding, syncs to `@aiui/sdk` notifications, and persists narrow "Allow Always" rules strictly outside cloned repos (`~/.praisonai/permissions/`).
- **Multi-Engine Choice:** PraisonAI Agent (100+ LLMs / Ollama), Claude Code CLI, OpenAI Codex CLI, Gemini CLI, and Grok CLI.
- **Mid-Flight Steering, Interrupts, Checkpoints & OpenShip:** Steer running agents mid-flight, restore file checkpoints, run OpenShip Self-Review, or open Draft PRs (never auto-merges).
- **Opt-In Terminal & 390 px Mobile Handoff:** Structured read-only command logs by default; pass `--enable-terminal` for an interactive workspace PTY. Responsive 4-tab layout on mobile.

## Quickstart

```bash
pip install aiui-code
aiui code serve --workspace /path/to/your/repo
# → http://127.0.0.1:8766/code
```

With authentication for remote/Tailscale access:

```bash
export GATEWAY_AUTH_TOKEN="your-secret-token"
export AIUI_REQUIRE_TOKEN=1
aiui code serve --workspace /path/to/repo --host 0.0.0.0 --port 8766 --require-auth
```

List detected engines:

```bash
aiui code engines
```

## Development

```bash
# Frontend (externalizes react & @aiui/sdk)
cd frontend && npm ci && npm test && npm run build

# Backend + plugin contract tests
pip install -e ".[dev]"
ruff check src tests
pytest -v
```
