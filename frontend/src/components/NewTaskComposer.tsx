import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import { codeApi } from '../api'
import type { EngineInfo, WorkspaceRecord } from '../types'

interface NewTaskComposerProps {
  workspaces: WorkspaceRecord[]
  engines: EngineInfo[]
  defaultWorkspaceId?: string
  onCreate: (payload: {
    workspace_id: string
    prompt: string
    engine: string
    model: string
    mode: 'safe' | 'plan' | 'auto'
    worktree: boolean
  }) => Promise<void>
}

const STARTER_TASKS = [
  {
    title: 'Explore this folder',
    subtitle: 'Map out key files and explain the structure',
    prompt: 'List the main files in this folder and summarize how this project is organized.',
  },
  {
    title: 'Find potential bugs',
    subtitle: 'Inspect key code for edge cases & issues',
    prompt: 'Review the core source files for potential bugs, security issues, or edge cases and summarize your findings.',
  },
  {
    title: 'Review recent changes',
    subtitle: 'Audit git status and suggest improvements',
    prompt: 'Inspect the current repository files and suggest the highest-impact improvements.',
  },
  {
    title: 'Add unit tests',
    subtitle: 'Draft focused tests for untested logic',
    prompt: 'Identify the most important untested functionality in this folder and propose focused unit tests.',
  },
] as const

export function NewTaskComposer({
  workspaces,
  engines,
  defaultWorkspaceId,
  onCreate,
}: NewTaskComposerProps) {
  const [workspaceId, setWorkspaceId] = useState(defaultWorkspaceId || workspaces[0]?.id || '')
  const [engine, setEngine] = useState(engines.find((e) => e.available)?.id || 'praisonai')
  const [mode, setMode] = useState<'safe' | 'plan' | 'auto'>('safe')
  const [worktree, setWorktree] = useState(true)
  const [model, setModel] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showFiles, setShowFiles] = useState(false)
  const [files, setFiles] = useState<Array<{ name: string; path: string; is_dir: boolean }>>([])
  const [fileQuery, setFileQuery] = useState('')
  const [prompt, setPrompt] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    if (defaultWorkspaceId && workspaces.some((w) => w.id === defaultWorkspaceId)) {
      setWorkspaceId(defaultWorkspaceId)
    } else if (!workspaceId && workspaces.length > 0) {
      setWorkspaceId(workspaces[0].id)
    }
  }, [defaultWorkspaceId, workspaceId, workspaces])

  useEffect(() => {
    if (!workspaceId) {
      setFiles([])
      return
    }
    const controller = new AbortController()
    void codeApi
      .workspaceFiles(workspaceId, '.', controller.signal)
      .then((res) => setFiles(res.files.slice(0, 60)))
      .catch(() => setFiles([]))
    return () => controller.abort()
  }, [workspaceId])

  const filteredFiles = fileQuery.trim()
    ? files.filter((f) => f.path.toLowerCase().includes(fileQuery.trim().toLowerCase())).slice(0, 10)
    : files.slice(0, 10)

  const attachFile = (path: string) => {
    const mention = `@${path}`
    setPrompt((prev) => (prev.includes(mention) ? prev : prev ? `${prev}\n${mention} ` : `${mention} `))
  }

  const submit = async () => {
    if (!workspaceId || !prompt.trim() || busy) return
    setBusy(true)
    setErr('')
    try {
      await onCreate({
        workspace_id: workspaceId,
        prompt: prompt.trim(),
        engine,
        model: model.trim(),
        mode,
        worktree,
      })
      setPrompt('')
    } catch (error) {
      setErr(error instanceof Error ? error.message : String(error))
    } finally {
      setBusy(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void submit()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      void submit()
    }
  }

  const activeWs = workspaces.find((w) => w.id === workspaceId)

  return (
    <div className="ac-welcome" data-testid="new-task-composer">
      <div className="ac-welcome-inner">
        <div className="ac-welcome-head">
          <h1>What would you like to work on?</h1>
          <p className="ac-welcome-sub">
            Describe your task in plain English. Changes run in a safe copy by default so your main files stay protected.
          </p>
        </div>

        <form className="ac-prompt-card" onSubmit={handleSubmit}>
          <textarea
            className="ac-prompt-textarea"
            rows={4}
            placeholder={
              activeWs
                ? `Ask the agent to inspect, fix, or build in ${activeWs.name}… (⌘+Enter to run)`
                : 'Add a workspace folder on the left to get started…'
            }
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={workspaces.length === 0}
          />

          {showFiles && files.length > 0 && (
            <div className="ac-attach-tray">
              <input
                type="text"
                className="ac-input ac-input-sm"
                placeholder="Filter files to reference with @…"
                value={fileQuery}
                onChange={(e) => setFileQuery(e.target.value)}
              />
              <div className="ac-file-pills" aria-label="Workspace files">
                {filteredFiles.map((f) => (
                  <button
                    key={f.path}
                    type="button"
                    className="ac-pill-btn"
                    onClick={() => attachFile(f.path)}
                  >
                    @{f.path}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showAdvanced && (
            <div className="ac-advanced-row">
              <label className="ac-inline-label">
                <span>Model override</span>
                <input
                  type="text"
                  className="ac-input ac-input-sm"
                  placeholder="Default (or e.g. gpt-4o, claude-sonnet-4-20250514, ollama/qwen2.5-coder)"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                />
              </label>
            </div>
          )}

          <div className="ac-prompt-bar">
            <div className="ac-prompt-controls">
              <select
                className="ac-select-pill"
                aria-label="Workspace folder"
                value={workspaceId}
                onChange={(e) => setWorkspaceId(e.target.value)}
                disabled={workspaces.length === 0}
              >
                {workspaces.map((ws) => (
                  <option key={ws.id} value={ws.id}>
                    Folder: {ws.name}
                  </option>
                ))}
              </select>

              <select
                className="ac-select-pill"
                aria-label="AI Engine"
                value={engine}
                onChange={(e) => setEngine(e.target.value)}
              >
                {engines.map((eng) => (
                  <option key={eng.id} value={eng.id}>
                    {eng.label.split(' (')[0]}
                    {eng.available ? '' : ' (not installed)'}
                  </option>
                ))}
              </select>

              <select
                className="ac-select-pill"
                aria-label="Safety mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as 'safe' | 'plan' | 'auto')}
              >
                <option value="safe">Ask before edits</option>
                <option value="plan">Plan only (read-only)</option>
                <option value="auto">Auto-apply edits</option>
              </select>

              <label
                className="ac-toggle-pill"
                title="Runs in an isolated git worktree branch so your main files stay untouched until you merge."
              >
                <input type="checkbox" checked={worktree} onChange={(e) => setWorktree(e.target.checked)} />
                <span>Isolated copy</span>
              </label>

              {files.length > 0 && (
                <button
                  type="button"
                  className={`ac-pill-btn ${showFiles ? 'is-active' : ''}`}
                  onClick={() => setShowFiles((v) => !v)}
                >
                  @ Files
                </button>
              )}

              <button
                type="button"
                className={`ac-pill-btn ${showAdvanced ? 'is-active' : ''}`}
                onClick={() => setShowAdvanced((v) => !v)}
              >
                Model
              </button>
            </div>

            <button
              type="submit"
              className="ac-btn ac-btn-primary ac-run-cta"
              disabled={busy || !workspaceId || !prompt.trim()}
            >
              {busy ? 'Starting…' : 'Run Task'}
            </button>
          </div>
          {err && <p className="ac-error ac-prompt-err" role="alert">{err}</p>}
        </form>

        <div className="ac-starters">
          <div className="ac-starters-label">Quick starters</div>
          <div className="ac-starter-grid">
            {STARTER_TASKS.map((item) => (
              <button
                key={item.title}
                type="button"
                className="ac-starter-card"
                disabled={workspaces.length === 0}
                onClick={() => setPrompt(item.prompt)}
              >
                <strong>{item.title}</strong>
                <span>{item.subtitle}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
