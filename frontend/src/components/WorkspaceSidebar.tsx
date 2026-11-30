import { useState, type MouseEvent } from 'react'
import type { RunRecord, WorkspaceRecord } from '../types'

interface WorkspaceSidebarProps {
  workspaces: WorkspaceRecord[]
  runs: RunRecord[]
  allowWebAdd: boolean
  activeRunId: string
  splitRunId: string
  pendingApprovals: number
  onSelectRun: (runId: string, split: boolean) => void
  onNewRun: (workspaceId?: string) => void
  onAddWorkspace: (path: string) => Promise<void>
  onRemoveWorkspace: (workspaceId: string) => Promise<void>
  onOpenInbox: () => void
}

export function WorkspaceSidebar({
  workspaces,
  runs,
  allowWebAdd,
  activeRunId,
  splitRunId,
  pendingApprovals,
  onSelectRun,
  onNewRun,
  onAddWorkspace,
  onRemoveWorkspace,
  onOpenInbox,
}: WorkspaceSidebarProps) {
  const [adding, setAdding] = useState(false)
  const [folderPath, setFolderPath] = useState('')
  const [err, setErr] = useState('')

  const submitFolder = async () => {
    if (!folderPath.trim()) return
    setErr('')
    try {
      await onAddWorkspace(folderPath.trim())
      setFolderPath('')
      setAdding(false)
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <aside className="ac-sidebar" aria-label="Coding workspaces and runs">
      <div className="ac-sidebar-head">
        <span className="ac-brand">PraisonAI Code</span>
        <div className="ac-btn-row">
          <button type="button" className="ac-btn ac-btn-xs" onClick={onOpenInbox} aria-label="Agent Inbox">
            Inbox{pendingApprovals > 0 ? ` (${pendingApprovals})` : ''}
          </button>
          <button
            type="button"
            className="ac-btn ac-btn-primary ac-btn-xs"
            onClick={() => onNewRun(workspaces[0]?.id)}
            disabled={workspaces.length === 0}
          >
            + Run
          </button>
        </div>
      </div>

      {allowWebAdd && (
        <div className="ac-add-ws">
          {adding ? (
            <div className="ac-add-ws-form">
              <input
                type="text"
                className="ac-input"
                placeholder="/path/to/repo"
                value={folderPath}
                autoFocus
                onChange={(e) => setFolderPath(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void submitFolder()
                  if (e.key === 'Escape') setAdding(false)
                }}
              />
              <div className="ac-btn-row">
                <button type="button" className="ac-btn ac-btn-primary ac-btn-xs" onClick={() => void submitFolder()}>
                  Add
                </button>
                <button type="button" className="ac-btn ac-btn-xs" onClick={() => setAdding(false)}>
                  Cancel
                </button>
              </div>
              {err && <p className="ac-error" role="alert">{err}</p>}
            </div>
          ) : (
            <button type="button" className="ac-btn ac-btn-xs ac-w-full" onClick={() => setAdding(true)}>
              + Add Workspace Folder
            </button>
          )}
        </div>
      )}

      <div className="ac-ws-list">
        {workspaces.length === 0 && (
          <div className="ac-empty">
            No workspaces registered. Start with <code>aiui code serve --workspace .</code> or add a folder above.
          </div>
        )}
        {workspaces.map((ws) => {
          const wsRuns = runs.filter((r) => r.workspace_id === ws.id)
          return (
            <section key={ws.id} className="ac-ws-group">
              <div className="ac-ws-header">
                <div className="ac-ws-title">
                  <strong>{ws.name}</strong>
                  {ws.branch && <span className="ac-chip">{ws.branch}</span>}
                </div>
                <div className="ac-btn-row">
                  <button
                    type="button"
                    className="ac-btn ac-btn-xs"
                    aria-label={`New run in ${ws.name}`}
                    onClick={() => onNewRun(ws.id)}
                  >
                    +
                  </button>
                  {allowWebAdd && (
                    <button
                      type="button"
                      className="ac-btn ac-btn-xs"
                      aria-label={`Remove workspace ${ws.name}`}
                      title={`Remove ${ws.name}`}
                      onClick={() => void onRemoveWorkspace(ws.id)}
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
              {wsRuns.length === 0 ? (
                <p className="ac-muted ac-ws-empty">No runs yet</p>
              ) : (
                <ul className="ac-run-list">
                  {wsRuns.map((run) => {
                    const isActive = run.id === activeRunId
                    const isSplit = run.id === splitRunId
                    return (
                      <li key={run.id}>
                        <button
                          type="button"
                          className={`ac-run-item ${isActive ? 'is-active' : ''} ${isSplit ? 'is-split' : ''}`}
                          title="Click to open; Cmd/Ctrl-click for 2-pane split view"
                          onClick={(e: MouseEvent) => onSelectRun(run.id, e.metaKey || e.ctrlKey)}
                        >
                          <div className="ac-run-row">
                            <span className={`ac-dot ac-dot-${run.status}`} aria-hidden="true" />
                            <span className="ac-run-title">{run.title}</span>
                          </div>
                          <div className="ac-run-meta">
                            <span>{run.engine}</span>
                            {run.branch && <span>{run.branch}</span>}
                            {(run.additions > 0 || run.deletions > 0) && (
                              <span>
                                <span className="ac-add">+{run.additions}</span>{' '}
                                <span className="ac-del">-{run.deletions}</span>
                              </span>
                            )}
                          </div>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          )
        })}
      </div>
    </aside>
  )
}
