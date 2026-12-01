import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import { codeApi } from '../api'
import type { EngineInfo, WorkspaceRecord } from '../types'
import {
  IconArrowUp,
  IconBug,
  IconCheck,
  IconChevronRight,
  IconCode,
  IconFolder,
  IconGitBranch,
  IconPlan,
  IconPlus,
  IconSliders,
} from './Icons'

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
    subagent_mode: 'background' | 'foreground'
    worktree: boolean
  }) => Promise<void>
}

const STARTER_ROWS = [
  {
    id: 'plan',
    icon: IconPlan,
    title: 'Start with a plan',
    subtitle: 'Align on implementation before writing code',
    mode: 'plan' as const,
    prompt: 'Inspect the repository structure and draft a clear implementation plan before making edits.',
  },
  {
    id: 'debug',
    icon: IconBug,
    title: 'Debug an issue',
    subtitle: 'Find root causes and fix tricky bugs',
    mode: 'safe' as const,
    prompt: 'Review the core source files for potential bugs, edge cases, or security issues and explain how to fix them.',
  },
  {
    id: 'explore',
    icon: IconCode,
    title: 'Explore this codebase',
    subtitle: 'Map key files and explain how it works',
    mode: 'safe' as const,
    prompt: 'List the main files in this folder and summarize how this project is organized.',
  },
  {
    id: 'tests',
    icon: IconCheck,
    title: 'Add unit tests',
    subtitle: 'Draft focused tests for critical logic',
    mode: 'safe' as const,
    prompt: 'Identify the most important untested functionality in this folder and add focused unit tests.',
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
  const [subagentMode, setSubagentMode] = useState<'background' | 'foreground'>('background')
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
    if (defaultWorkspaceId) {
      setWorkspaceId(defaultWorkspaceId)
    }
  }, [defaultWorkspaceId])

  useEffect(() => {
    if (!workspaceId && workspaces.length > 0) {
      setWorkspaceId(workspaces[0].id)
    }
  }, [workspaceId, workspaces])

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
    ? files.filter((f) => f.path.toLowerCase().includes(fileQuery.trim().toLowerCase())).slice(0, 12)
    : files.slice(0, 12)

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
        subagent_mode: subagentMode,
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
        <div className="ac-welcome-context">
          <label className="ac-ghost-select-wrap">
            <IconFolder size={13} />
            <select
              className="ac-ghost-select"
              aria-label="Workspace folder"
              value={workspaceId}
              onChange={(e) => setWorkspaceId(e.target.value)}
              disabled={workspaces.length === 0}
            >
              {workspaces.length === 0 ? (
                <option value="">No folder added</option>
              ) : (
                workspaces.map((ws) => (
                  <option key={ws.id} value={ws.id}>
                    {ws.name}
                  </option>
                ))
              )}
            </select>
          </label>

          <label
            className="ac-ghost-toggle"
            title="Runs in an isolated git worktree branch so your main files stay untouched until you merge."
          >
            <input type="checkbox" checked={worktree} onChange={(e) => setWorktree(e.target.checked)} />
            <IconGitBranch size={13} />
            <span>{worktree ? 'Isolated worktree' : 'Direct workspace'}</span>
          </label>
        </div>

        <form className="ac-prompt-card" onSubmit={handleSubmit}>
          <textarea
            className="ac-prompt-textarea"
            rows={3}
            placeholder={
              activeWs
                ? `Plan, build, or fix in ${activeWs.name} — @ for files, ⌘↵ to run`
                : 'Add a project folder on the left to get started…'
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
                <span>Model</span>
                <input
                  type="text"
                  className="ac-input ac-input-sm"
                  placeholder="Default (or gpt-4o, claude-sonnet-4-20250514, ollama/qwen2.5-coder)"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                />
              </label>
              <label className="ac-inline-label">
                <span>Sub-agents</span>
                <select
                  className="ac-input ac-input-sm"
                  aria-label="Sub-agent mode"
                  title="Background (default): sub-agents work asynchronously so you can keep chatting with the main agent"
                  value={subagentMode}
                  onChange={(e) => setSubagentMode(e.target.value as 'background' | 'foreground')}
                >
                  <option value="background">Background (default)</option>
                  <option value="foreground">Foreground (wait inline)</option>
                </select>
              </label>
            </div>
          )}

          <div className="ac-prompt-bar">
            <div className="ac-prompt-controls">
              {files.length > 0 && (
                <button
                  type="button"
                  className={`ac-composer-icon-btn ${showFiles ? 'is-active' : ''}`}
                  aria-label="Attach workspace files"
                  title="Reference @ files"
                  onClick={() => setShowFiles((v) => !v)}
                >
                  <IconPlus size={15} />
                </button>
              )}

              <select
                className="ac-ghost-select"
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
                className="ac-ghost-select"
                aria-label="Safety mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as 'safe' | 'plan' | 'auto')}
              >
                <option value="safe">Ask before edits</option>
                <option value="plan">Plan only</option>
                <option value="auto">Auto-apply</option>
              </select>

              <button
                type="button"
                className={`ac-ghost-btn ${showAdvanced ? 'is-active' : ''}`}
                onClick={() => setShowAdvanced((v) => !v)}
                aria-label="Model and options"
                title="Custom model and sub-agent options"
              >
                <IconSliders size={13} />
                <span>{model.trim() || 'Model'}</span>
              </button>
            </div>

            <button
              type="submit"
              className="ac-send-circle"
              aria-label={busy ? 'Starting task' : 'Run Task'}
              title="Run Task (⌘+Enter)"
              disabled={busy || !workspaceId || !prompt.trim()}
            >
              <IconArrowUp size={16} />
            </button>
          </div>
          {err && <p className="ac-error ac-prompt-err" role="alert">{err}</p>}
        </form>

        <div className="ac-starter-rows" aria-label="Quick starters">
          {STARTER_ROWS.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                className="ac-starter-row"
                disabled={workspaces.length === 0}
                onClick={() => {
                  setMode(item.mode)
                  setPrompt(item.prompt)
                }}
              >
                <span className="ac-starter-row-left">
                  <Icon size={15} className="ac-starter-row-icon" />
                  <strong>{item.title}</strong>
                  <span className="ac-starter-row-sub">{item.subtitle}</span>
                </span>
                <IconChevronRight size={14} className="ac-starter-row-chev" />
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
