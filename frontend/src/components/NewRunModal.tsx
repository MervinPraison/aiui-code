import { useEffect, useState, type FormEvent } from 'react'
import { codeApi } from '../api'
import type { EngineInfo, WorkspaceRecord } from '../types'

interface NewRunModalProps {
  workspaces: WorkspaceRecord[]
  engines: EngineInfo[]
  defaultWorkspaceId?: string
  onClose: () => void
  onCreate: (payload: {
    workspace_id: string
    prompt: string
    engine: string
    model: string
    mode: 'safe' | 'plan' | 'auto'
    worktree: boolean
  }) => Promise<void>
}

export function NewRunModal({
  workspaces,
  engines,
  defaultWorkspaceId,
  onClose,
  onCreate,
}: NewRunModalProps) {
  const [workspaceId, setWorkspaceId] = useState(defaultWorkspaceId || workspaces[0]?.id || '')
  const [engine, setEngine] = useState(engines.find((e) => e.available)?.id || 'praisonai')
  const [model, setModel] = useState('')
  const [mode, setMode] = useState<'safe' | 'plan' | 'auto'>('safe')
  const [worktree, setWorktree] = useState(true)
  const [prompt, setPrompt] = useState('')
  const [files, setFiles] = useState<Array<{ name: string; path: string; is_dir: boolean }>>([])
  const [fileQuery, setFileQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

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
    ? files.filter((f) => f.path.toLowerCase().includes(fileQuery.trim().toLowerCase())).slice(0, 8)
    : files.slice(0, 8)

  const attachFile = (path: string) => {
    const mention = `@${path}`
    setPrompt((prev) => (prev.includes(mention) ? prev : prev ? `${prev}\n${mention} ` : `${mention} `))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!workspaceId || !prompt.trim()) return
    setBusy(true)
    setErr('')
    try {
      await onCreate({ workspace_id: workspaceId, prompt: prompt.trim(), engine, model: model.trim(), mode, worktree })
      onClose()
    } catch (error) {
      setErr(error instanceof Error ? error.message : String(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ac-modal-backdrop" role="dialog" aria-modal="true" aria-label="Start new coding agent run">
      <form className="ac-modal" onSubmit={(e) => void handleSubmit(e)}>
        <div className="ac-modal-head">
          <h2>New Agent Run</h2>
          <button type="button" className="ac-btn ac-btn-xs" aria-label="Close" onClick={onClose}>
            Close
          </button>
        </div>

        <label className="ac-field">
          <span>Workspace</span>
          <select className="ac-input" value={workspaceId} onChange={(e) => setWorkspaceId(e.target.value)}>
            {workspaces.map((ws) => (
              <option key={ws.id} value={ws.id}>
                {ws.name} ({ws.path})
              </option>
            ))}
          </select>
        </label>

        <div className="ac-grid-2">
          <label className="ac-field">
            <span>Engine</span>
            <select className="ac-input" value={engine} onChange={(e) => setEngine(e.target.value)}>
              {engines.map((eng) => (
                <option key={eng.id} value={eng.id}>
                  {eng.label} {eng.available ? '' : '(not installed)'}
                </option>
              ))}
            </select>
          </label>
          <label className="ac-field">
            <span>Mode</span>
            <select className="ac-input" value={mode} onChange={(e) => setMode(e.target.value as 'safe' | 'plan' | 'auto')}>
              <option value="safe">Safe (ask approval)</option>
              <option value="plan">Plan first</option>
              <option value="auto">Auto</option>
            </select>
          </label>
        </div>

        <label className="ac-field">
          <span>Model override (optional)</span>
          <input
            type="text"
            className="ac-input"
            placeholder="e.g. gpt-4o, claude-sonnet-4-20250514, ollama/qwen2.5-coder"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          />
        </label>

        <label className="ac-checkbox">
          <input type="checkbox" checked={worktree} onChange={(e) => setWorktree(e.target.checked)} />
          <span>Isolate run in a dedicated git worktree</span>
        </label>

        {files.length > 0 && (
          <div className="ac-field">
            <span>Attach @file context</span>
            <input
              type="text"
              className="ac-input"
              placeholder="Filter workspace files to @mention…"
              value={fileQuery}
              onChange={(e) => setFileQuery(e.target.value)}
            />
            <div className="ac-file-pills" aria-label="Workspace files">
              {filteredFiles.map((f) => (
                <button
                  key={f.path}
                  type="button"
                  className="ac-btn ac-btn-xs"
                  onClick={() => attachFile(f.path)}
                >
                  @{f.path}
                  {f.is_dir ? '/' : ''}
                </button>
              ))}
            </div>
          </div>
        )}

        <label className="ac-field">
          <span>Task prompt</span>
          <textarea
            className="ac-textarea"
            rows={4}
            required
            autoFocus
            placeholder="Describe the change, bug fix, or refactor..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </label>

        {err && <p className="ac-error" role="alert">{err}</p>}

        <div className="ac-modal-foot">
          <button type="button" className="ac-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="ac-btn ac-btn-primary" disabled={busy || !prompt.trim()}>
            {busy ? 'Starting…' : 'Start Run'}
          </button>
        </div>
      </form>
    </div>
  )
}
