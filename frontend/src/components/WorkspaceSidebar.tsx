import { useEffect, useState, type MouseEvent } from 'react'
import sdk, { useThemeMode } from '@aiui/sdk'
import { codeApi } from '../api'
import { useCodeChrome } from '../chromeContext'
import type { RunRecord, WorkspaceRecord } from '../types'
import {
  IconArchive,
  IconArchiveRestore,
  IconClose,
  IconFolder,
  IconFolderPlus,
  IconInbox,
  IconMoon,
  IconPanelLeft,
  IconPin,
  IconPlus,
  IconSearch,
  IconSplit,
  IconSun,
  IconTerminal,
} from './Icons'

interface WorkspaceSidebarProps {
  workspaces: WorkspaceRecord[]
  runs: RunRecord[]
  allowWebAdd: boolean
  activeRunId: string
  splitRunId: string
  pendingApprovals: number
  onSelectRun: (runId: string, split: boolean) => void
  onDeleteRun: (runId: string) => Promise<void>
  onTogglePin?: (run: RunRecord) => Promise<void>
  onToggleArchive?: (run: RunRecord) => Promise<void>
  showArchived?: boolean
  onToggleShowArchived?: () => void
  onNewRun: (workspaceId?: string) => void
  onAddWorkspace: (path: string) => Promise<void>
  onRemoveWorkspace: (workspaceId: string) => Promise<void>
  onOpenInbox: () => void
  onOpenTerminal: () => void
  onToggleCollapse?: () => void
}

function formatAge(iso: string): string {
  if (!iso) return ''
  const diffSec = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1000))
  if (Number.isNaN(diffSec)) return ''
  if (diffSec < 60) return 'now'
  const mins = Math.floor(diffSec / 60)
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d`
  return `${Math.floor(days / 30)}mo`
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
  onTogglePin,
  onToggleArchive,
  showArchived = false,
  onToggleShowArchived,
  onNewRun,
  onAddWorkspace,
  onRemoveWorkspace,
  onOpenInbox,
  onOpenTerminal,
  onToggleCollapse,
}: WorkspaceSidebarProps) {
  const chrome = useCodeChrome()
  const [adding, setAdding] = useState(false)
  const [folderPath, setFolderPath] = useState('')
  const [filter, setFilter] = useState('')
  const [showFilter, setShowFilter] = useState(false)
  const [ftsHits, setFtsHits] = useState<Set<string> | null>(null)
  const [err, setErr] = useState('')
  const themeMode = useThemeMode()
  const isDark = themeMode === 'dark'

  useEffect(() => {
    const qTrim = filter.trim()
    if (!qTrim) {
      setFtsHits(null)
      return
    }
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      void codeApi
        .searchRuns(qTrim, 50, controller.signal)
        .then((res) => setFtsHits(new Set(res.runs.map((r) => r.id))))
        .catch(() => {})
    }, 160)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [filter])

  const toggleTheme = () => {
    if (sdk.SDK_FEATURES?.includes('theme-control') && typeof sdk.toggleThemeMode === 'function') {
      ;(sdk.toggleThemeMode as () => void)()
    } else {
      chrome?.toggleColorMode()
    }
  }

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
      <div className="ac-sidebar-brand">
        <button
          type="button"
          className="ac-brand-btn"
          onClick={() => onNewRun(workspaces[0]?.id)}
          title="PraisonAI Code — New Task"
        >
          <span className="ac-logo-mark" aria-hidden="true">P</span>
          <span className="ac-brand-title">Code</span>
        </button>
        <div className="ac-brand-actions">
          <button
            type="button"
            className="ac-icon-btn"
            aria-label="Search or run a command"
            title="Command palette (⌘K)"
            onClick={() => {
              if (chrome) chrome.openPalette()
              else setShowFilter((v) => !v)
            }}
          >
            <IconSearch size={15} />
          </button>
          {onToggleCollapse && (
            <button
              type="button"
              className="ac-icon-btn"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              onClick={onToggleCollapse}
            >
              <IconPanelLeft size={15} />
            </button>
          )}
        </div>
      </div>

      <nav className="ac-sidebar-nav" aria-label="Primary actions">
        <button
          type="button"
          className="ac-nav-item ac-nav-new"
          onClick={() => onNewRun(workspaces[0]?.id)}
          disabled={workspaces.length === 0}
        >
          <IconPlus size={15} />
          <span>New Task</span>
        </button>

        <button
          type="button"
          className={`ac-nav-item ${pendingApprovals > 0 ? 'has-badge' : ''}`}
          onClick={onOpenInbox}
          aria-label="Agent Inbox"
        >
          <IconInbox size={15} />
          <span>Inbox</span>
          {pendingApprovals > 0 && <span className="ac-nav-badge">{pendingApprovals}</span>}
        </button>

        <button
          type="button"
          className="ac-nav-item"
          onClick={onOpenTerminal}
          aria-label="Open Terminal"
        >
          <IconTerminal size={15} />
          <span>Terminal</span>
        </button>

        {allowWebAdd && !adding && (
          <button
            type="button"
            className="ac-nav-item"
            onClick={() => setAdding(true)}
          >
            <IconFolderPlus size={15} />
            <span>Add Folder</span>
          </button>
        )}

        {(showFilter || runs.length > 0) && (
          <div className="ac-filter-wrap">
            <IconSearch size={13} className="ac-filter-icon" />
            <input
              type="search"
              className="ac-filter-input"
              placeholder="Search tasks & replies…"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Search tasks"
            />
          </div>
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
              <button type="button" className="ac-btn ac-btn-ghost ac-btn-xs" onClick={() => setAdding(false)}>
                Cancel
              </button>
            </div>
            {err && <p className="ac-error" role="alert">{err}</p>}
          </div>
        )}
      </nav>

      <div className="ac-ws-list">
        <div className="ac-section-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Projects</span>
          {onToggleShowArchived && (
            <button
              type="button"
              className="ac-btn ac-btn-ghost ac-btn-xs"
              style={{ fontSize: 10, padding: '1px 5px' }}
              onClick={onToggleShowArchived}
              title={showArchived ? 'Hide archived tasks' : 'Show archived tasks'}
            >
              {showArchived ? 'Hide archived' : 'Archived'}
            </button>
          )}
        </div>
        {workspaces.length === 0 && (
          <div className="ac-empty-sm">
            No folders yet. Click <strong>Add Folder</strong> or run <code>aiui code serve --workspace .</code>.
          </div>
        )}
        {workspaces.map((ws) => {
          const wsRuns = runs.filter(
            (r) =>
              r.workspace_id === ws.id &&
              (!q ||
                (ftsHits !== null
                  ? ftsHits.has(r.id)
                  : r.title.toLowerCase().includes(q) ||
                    r.branch.toLowerCase().includes(q) ||
                    (r.preview || '').toLowerCase().includes(q))),
          )
          return (
            <section key={ws.id} className="ac-ws-group">
              <div className="ac-ws-header">
                <button
                  type="button"
                  className="ac-ws-title-btn"
                  title={`${ws.path}${ws.branch ? ` (${ws.branch})` : ''} — Click to start a task`}
                  onClick={() => onNewRun(ws.id)}
                >
                  <IconFolder size={14} className="ac-ws-icon" />
                  <span className="ac-ws-name">{ws.name}</span>
                  {ws.branch && <span className="ac-ws-branch">{ws.branch}</span>}
                </button>
                <div className="ac-ws-actions">
                  <button
                    type="button"
                    className="ac-icon-btn ac-icon-btn-sm"
                    aria-label={`New task in ${ws.name}`}
                    title={`New task in ${ws.name}`}
                    onClick={() => onNewRun(ws.id)}
                  >
                    <IconPlus size={13} />
                  </button>
                  {allowWebAdd && (
                    <button
                      type="button"
                      className="ac-icon-btn ac-icon-btn-sm"
                      aria-label={`Remove workspace ${ws.name}`}
                      title={`Remove ${ws.name}`}
                      onClick={() => void onRemoveWorkspace(ws.id)}
                    >
                      <IconClose size={13} />
                    </button>
                  )}
                </div>
              </div>

              {wsRuns.length > 0 && (
                <ul className="ac-run-list">
                  {wsRuns.map((run) => {
                    const isActive = run.id === activeRunId
                    const isSplit = run.id === splitRunId
                    const age = formatAge(run.updated_at || run.created_at)
                    return (
                      <li key={run.id} className="ac-run-li">
                        <button
                          type="button"
                          className={`ac-run-item ${isActive ? 'is-active' : ''} ${isSplit ? 'is-split' : ''} ${run.archived ? 'is-archived' : ''}`}
                          title="Click to open · Cmd/Ctrl-click to compare side-by-side"
                          onClick={(e: MouseEvent) => onSelectRun(run.id, e.metaKey || e.ctrlKey)}
                        >
                          <div className="ac-run-row">
                            <span className={`ac-dot ac-dot-${run.status}`} aria-hidden="true" />
                            <span className="ac-run-title">{run.title}</span>
                            {run.unread && !isActive && (
                              <span
                                className="ac-unread-dot"
                                title="Unread updates"
                                aria-label="Unread updates"
                              />
                            )}
                            {run.is_pinned && (
                              <span className="ac-pin-tag" title="Pinned">
                                Pin
                              </span>
                            )}
                            {run.archived && (
                              <span className="ac-archived-tag" title="Archived">
                                Archived
                              </span>
                            )}
                            {(run.active_subagents ?? 0) > 0 && (
                              <span
                                className="ac-run-subbadge"
                                title={`${run.active_subagents} sub-agent(s) working in background`}
                              >
                                {run.active_subagents} bg
                              </span>
                            )}
                            {age && <span className="ac-run-age">{age}</span>}
                          </div>
                          {(run.additions > 0 || run.deletions > 0 || run.engine !== 'praisonai') && (
                            <div className="ac-run-meta">
                              <span>{run.engine}</span>
                              {(run.additions > 0 || run.deletions > 0) && (
                                <span className="ac-meta-diff">
                                  <span className="ac-add">+{run.additions}</span>
                                  <span className="ac-del">-{run.deletions}</span>
                                </span>
                              )}
                            </div>
                          )}
                        </button>
                        <div className="ac-run-hover-actions">
                          {onTogglePin && (
                            <button
                              type="button"
                              className={`ac-icon-btn ac-icon-btn-sm ${run.is_pinned ? 'is-active' : ''}`}
                              aria-label={run.is_pinned ? `Unpin ${run.title}` : `Pin ${run.title}`}
                              title={run.is_pinned ? 'Unpin' : 'Pin to top'}
                              onClick={() => void onTogglePin(run)}
                            >
                              <IconPin size={13} />
                            </button>
                          )}
                          {onToggleArchive && (
                            <button
                              type="button"
                              className={`ac-icon-btn ac-icon-btn-sm ${run.archived ? 'is-active' : ''}`}
                              aria-label={run.archived ? `Unarchive ${run.title}` : `Archive ${run.title}`}
                              title={run.archived ? 'Restore from archive' : 'Archive task'}
                              onClick={() => void onToggleArchive(run)}
                            >
                              {run.archived ? <IconArchiveRestore size={13} /> : <IconArchive size={13} />}
                            </button>
                          )}
                          {activeRunId && activeRunId !== run.id && (
                            <button
                              type="button"
                              className="ac-icon-btn ac-icon-btn-sm"
                              aria-label={`Compare ${run.title} side by side`}
                              title="Compare side-by-side"
                              onClick={() => onSelectRun(run.id, true)}
                            >
                              <IconSplit size={13} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="ac-icon-btn ac-icon-btn-sm"
                            aria-label={`Delete task ${run.title}`}
                            title="Delete task"
                            onClick={() => void onDeleteRun(run.id)}
                          >
                            <IconClose size={13} />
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

      <footer className="ac-sidebar-foot">
        <button
          type="button"
          className="ac-foot-btn"
          onClick={toggleTheme}
          aria-pressed={isDark}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
        >
          {isDark ? <IconMoon size={14} /> : <IconSun size={14} />}
          <span>{isDark ? 'Dark' : 'Light'}</span>
        </button>
        <span className="ac-foot-status">Local</span>
        {chrome && <chrome.Slot name="header:right" className="ac-topbar-slot" />}
      </footer>
    </aside>
  )
}
