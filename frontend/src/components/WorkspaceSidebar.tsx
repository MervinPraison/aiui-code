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
  onDeleteRun: (runId: string) => Promise<void>
  onNewRun: (workspaceId?: string) => void
  onAddWorkspace: (path: string) => Promise<void>
  onRemoveWorkspace: (workspaceId: string) => Promise<void>
  onOpenInbox: () => void
}

const STATUS_LABEL: Record<string, string> = {
  running: 'Running',
  completed: 'Done',
  failed: 'Failed',
  interrupted: 'Stopped',
}

function shortBranch(branch: string): string {
  if (!branch) return ''
  return branch.replace(/^praisonai\//, '')
}

export function WorkspaceSidebar({
  workspaces,
  runs,
  allowWebAdd,
  activeRunId,
  splitRunId,
  pendingApprovals,
  onSelectRun,
  onDeleteRun,
  onNewRun,
  onAddWorkspace,
  onRemoveWorkspace,
  onOpenInbox,
}: WorkspaceSidebarProps) {
  const [adding, setAdding] = useState(false)
  const [folderPath, setFolderPath] = useState('')
  const [filter, setFilter] = useState('')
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

  const q = filter.trim().toLowerCase()

  return (
    <aside className="ac-sidebar" aria-label="Coding workspaces and tasks">
      <div className="ac-sidebar-head">
        <button
          type="button"
          className="ac-btn ac-btn-primary ac-btn-sm ac-flex-1"
          onClick={() => onNewRun(workspaces[0]?.id)}
          disabled={workspaces.length === 0}
        >
          + New Task
        </button>
        <button
          type="button"
          className={`ac-btn ac-btn-sm ${pendingApprovals > 0 ? 'ac-btn-attention' : ''}`}
          onClick={onOpenInbox}
          aria-label="Agent Inbox"
        >
          Inbox{pendingApprovals > 0 ? ` (${pendingApprovals})` : ''}
        </button>
      </div>

      <div className="ac-sidebar-tools">
        <input
          type="search"
          className="ac-input ac-input-sm"
          placeholder="Filter tasks…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter tasks"
        />
        {allowWebAdd && !adding && (
          <button
            type="button"
            className="ac-btn ac-btn-xs ac-w-full"
            onClick={() => setAdding(true)}
          >
            + Add Folder
          </button>
        )}
        {allowWebAdd && adding && (
          <div className="ac-add-ws-form">
            <input
              type="text"
              className="ac-input ac-input-sm"
              placeholder="/path/to/your/folder"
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
        )}
      </div>

      <div className="ac-ws-list">
        {workspaces.length === 0 && (
          <div className="ac-empty">
            No folders added yet. Click <strong>+ Add Folder</strong> above or run <code>aiui code serve --workspace .</code>.
          </div>
        )}
        {workspaces.map((ws) => {
          const wsRuns = runs.filter(
            (r) => r.workspace_id === ws.id && (!q || r.title.toLowerCase().includes(q) || r.branch.toLowerCase().includes(q)),
          )
          return (
            <section key={ws.id} className="ac-ws-group">
              <div className="ac-ws-header">
                <div className="ac-ws-title" title={ws.path}>
                  <span className="ac-ws-name">{ws.name}</span>
                  {ws.branch && <span className="ac-chip">{ws.branch}</span>}
                </div>
                <div className="ac-btn-row">
                  <button
                    type="button"
                    className="ac-icon-btn"
                    aria-label={`New task in ${ws.name}`}
                    title={`New task in ${ws.name}`}
                    onClick={() => onNewRun(ws.id)}
                  >
                    +
                  </button>
                  {allowWebAdd && (
                    <button
                      type="button"
                      className="ac-icon-btn"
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
                <p className="ac-muted ac-ws-empty">{q ? 'No matching tasks' : 'No tasks yet'}</p>
              ) : (
                <ul className="ac-run-list">
                  {wsRuns.map((run) => {
                    const isActive = run.id === activeRunId
                    const isSplit = run.id === splitRunId
                    const br = shortBranch(run.branch)
                    return (
                      <li key={run.id} className="ac-run-li">
                        <button
                          type="button"
                          className={`ac-run-item ${isActive ? 'is-active' : ''} ${isSplit ? 'is-split' : ''}`}
                          title="Click to open · Cmd/Ctrl-click to compare side-by-side"
                          onClick={(e: MouseEvent) => onSelectRun(run.id, e.metaKey || e.ctrlKey)}
                        >
                          <div className="ac-run-row">
                            <span className={`ac-dot ac-dot-${run.status}`} aria-hidden="true" />
                            <span className="ac-run-title">{run.title}</span>
                            <span className={`ac-status-pill is-${run.status}`}>
                              {STATUS_LABEL[run.status] ?? run.status}
                            </span>
                          </div>
                          <div className="ac-run-meta">
                            <span className="ac-meta-tag">{run.engine}</span>
                            {br && <span className="ac-meta-branch" title={run.branch}>{br}</span>}
                            {(run.additions > 0 || run.deletions > 0) && (
                              <span className="ac-meta-diff">
                                <span className="ac-add">+{run.additions}</span>
                                <span className="ac-del">-{run.deletions}</span>
                              </span>
                            )}
                          </div>
                        </button>
                        <div className="ac-run-hover-actions">
                          {activeRunId && activeRunId !== run.id && (
                            <button
                              type="button"
                              className="ac-icon-btn"
                              aria-label={`Compare ${run.title} side by side`}
                              title="Compare side-by-side"
                              onClick={() => onSelectRun(run.id, true)}
                            >
                              ◫
                            </button>
                          )}
                          <button
                            type="button"
                            className="ac-icon-btn"
                            aria-label={`Delete task ${run.title}`}
                            title="Delete task"
                            onClick={() => void onDeleteRun(run.id)}
                          >
                            ×
                          </button>
                        </div>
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
