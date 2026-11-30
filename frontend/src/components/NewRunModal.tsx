import { useState, type FormEvent } from 'react'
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
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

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
