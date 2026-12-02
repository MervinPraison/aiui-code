import { useCallback, useEffect, useRef, useState } from 'react'
import { notifications, notify, useLiveData } from '@aiui/sdk'
import { codeApi } from './api'
import { IconClose, IconFileDiff, IconInbox, IconPanelLeft, IconTerminal } from './components/Icons'
import { InboxDrawer } from './components/InboxDrawer'
import { NewRunModal } from './components/NewRunModal'
import { NewTaskComposer } from './components/NewTaskComposer'
import { RunThread } from './components/RunThread'
import { TerminalPane } from './components/TerminalPane'
import { WorkspaceSidebar } from './components/WorkspaceSidebar'
import { DiffReviewPane } from './diff/DiffReviewPane'
import { usePluginSocket } from './hooks/usePluginSocket'
import type {
  CheckpointItem,
  DiffSummary,
  PendingApproval,
  QueuedMessageItem,
  RunEvent,
  RunRecord,
  SubagentRecord,
} from './types'

type RightTab = 'diff' | 'inbox' | 'terminal'
type MobileTab = 'runs' | 'thread' | 'diff' | 'inbox'

function useRunStream(runId: string) {
  const [run, setRun] = useState<RunRecord | null>(null)
  const [events, setEvents] = useState<RunEvent[]>([])
  const [subagents, setSubagents] = useState<SubagentRecord[]>([])
  const [queued, setQueued] = useState<QueuedMessageItem[]>([])
  const [diff, setDiff] = useState<DiffSummary | null>(null)
  const [checkpoints, setCheckpoints] = useState<CheckpointItem[]>([])

  const refresh = useCallback(async () => {
    if (!runId) return
    try {
      const [detail, diffRes, cpRes] = await Promise.all([
        codeApi.getRun(runId),
        codeApi.diff(runId),
        codeApi.checkpoints(runId),
      ])
      setRun(detail.run)
      setEvents(detail.events)
      setSubagents(detail.subagents ?? [])
      setQueued(detail.queued ?? [])
      setDiff(diffRes)
      setCheckpoints(cpRes.checkpoints)
    } catch {
      // Retain last good state on transient error.
    }
  }, [runId])

  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const scheduleRefresh = useCallback(() => {
    if (refreshTimerRef.current !== null) return
    refreshTimerRef.current = setTimeout(() => {
      refreshTimerRef.current = null
      void refresh()
    }, 150)
  }, [refresh])

  useEffect(() => {
    if (!runId) {
      setRun(null)
      setEvents([])
      setSubagents([])
      setQueued([])
      setDiff(null)
      setCheckpoints([])
      return
    }
    void refresh()
    return () => {
      if (refreshTimerRef.current !== null) {
        clearTimeout(refreshTimerRef.current)
        refreshTimerRef.current = null
      }
    }
  }, [refresh, runId])

  usePluginSocket(runId ? `/api/plugins/code/ws/runs/${encodeURIComponent(runId)}?after_seq=0` : null, {
    enabled: Boolean(runId),
    ...(typeof (globalThis as { __AIUI_SDK__?: unknown }).__AIUI_SDK__ !== 'undefined'
      ? { cursorParam: 'after_seq' }
      : {}),
    onJson: (raw) => {
      const ev = raw as RunEvent
      if (!ev || typeof ev.seq !== 'number') return
      setEvents((prev) => (prev.some((x) => x.seq === ev.seq) ? prev : [...prev, ev]))
      if (ev.type === 'queue.updated') {
        const qList = ev.payload.queued
        if (Array.isArray(qList)) {
          setQueued(qList as QueuedMessageItem[])
        }
        scheduleRefresh()
      } else if (
        ev.type === 'run.completed' ||
        ev.type === 'run.failed' ||
        ev.type === 'run.interrupted' ||
        ev.type === 'run.retried' ||
        ev.type === 'diff.updated' ||
        ev.type.startsWith('subagent.')
      ) {
        scheduleRefresh()
      }
    },
  })

  return { run, events, subagents, queued, diff, checkpoints, refresh }
}

export function CodeWorkspacePage() {
  const [showArchived, setShowArchived] = useState(false)
  const wsData = useLiveData('code:workspaces', (signal) => codeApi.workspaces(signal), { intervalMs: 20_000 })
  const runsData = useLiveData(
    showArchived ? 'code:runs:all' : 'code:runs',
    (signal) => codeApi.runs(undefined, signal, showArchived),
    { intervalMs: 15_000 },
  )
  const enginesData = useLiveData('code:engines', (signal) => codeApi.engines(signal), { intervalMs: 60_000 })
  const healthData = useLiveData('code:health', (signal) => codeApi.health(signal), { intervalMs: 20_000 })
  const approvalsData = useLiveData('code:approvals', (signal) => codeApi.approvals(undefined, signal), { intervalMs: 15_000 })

  const workspaces = wsData.data?.workspaces ?? []
  const allowWebAdd = wsData.data?.allow_web_add ?? false
  const runs = runsData.data?.runs ?? []
  const engines = enginesData.data?.engines ?? []
  const approvals: PendingApproval[] = approvalsData.data?.approvals ?? []
  const pendingCount =
    approvals.filter((a) => a.status === 'pending').length +
    runs.filter((r) => (r.mode === 'plan' && r.status === 'completed') || r.status === 'failed').length
  const terminalEnabled = healthData.data?.terminal_enabled ?? false

  const [activeRunId, setActiveRunId] = useState('')
  const [composerWsId, setComposerWsId] = useState('')
  const [composerNonce, setComposerNonce] = useState(0)
  const [splitRunId, setSplitRunId] = useState('')
  const [rightTab, setRightTab] = useState<RightTab>('diff')
  const [mobileTab, setMobileTab] = useState<MobileTab>('thread')
  const [modalWsId, setModalWsId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  // Clean Cursor/Claude welcome canvas: hide empty inspector until a task is active or user opens Inbox/Terminal.
  const [showInspector, setShowInspector] = useState(false)

  const refreshersRef = useRef({
    workspaces: wsData.refresh,
    runs: runsData.refresh,
    approvals: approvalsData.refresh,
  })
  refreshersRef.current = {
    workspaces: wsData.refresh,
    runs: runsData.refresh,
    approvals: approvalsData.refresh,
  }

  // Global WS feed (auto-reconnecting via @aiui/sdk useWebSocket): syncs approvals, live runs, and CLI/MCP ui.control.
  const globalTimersRef = useRef<Partial<Record<'workspaces' | 'runs' | 'approvals', ReturnType<typeof setTimeout>>>>({})
  const scheduleGlobal = useCallback((key: 'workspaces' | 'runs' | 'approvals') => {
    if (globalTimersRef.current[key]) return
    globalTimersRef.current[key] = setTimeout(() => {
      delete globalTimersRef.current[key]
      void refreshersRef.current[key]()
    }, 250)
  }, [])

  useEffect(() => {
    const timers = globalTimersRef.current
    return () => {
      Object.values(timers).forEach((t) => {
        if (t) clearTimeout(t)
      })
    }
  }, [])

  usePluginSocket('/api/plugins/code/ws/events', {
    onJson: (raw) => {
      const ev = raw as RunEvent
      if (!ev || typeof ev.type !== 'string') return
      if (ev.type === 'approval.requested') {
        const tool = String(ev.payload.tool_name || 'tool')
        notify('Approval required', { description: `${tool} requested in task ${ev.run_id}` })
        notifications.push({
          title: `Approval needed: ${tool}`,
          type: 'warning',
          category: 'code-approval',
        })
        scheduleGlobal('approvals')
      } else if (ev.type === 'approval.resolved') {
        scheduleGlobal('approvals')
      } else if (ev.type === 'ui.control') {
        const p = ev.payload
        if (typeof p.run_id === 'string' && p.run_id) {
          setActiveRunId(p.run_id)
          setMobileTab('thread')
        }
        if (p.clear_split === true) {
          setSplitRunId('')
        } else if (typeof p.split_run_id === 'string' && p.split_run_id) {
          setSplitRunId(p.split_run_id)
        }
        if (p.tab === 'diff' || p.tab === 'inbox' || p.tab === 'terminal') {
          setRightTab(p.tab)
          setShowInspector(true)
          if (p.tab === 'diff' || p.tab === 'inbox') setMobileTab(p.tab)
        }
        if (p.open_new_run === true) {
          const wsTarget = typeof p.workspace_id === 'string' && p.workspace_id ? p.workspace_id : ''
          setActiveRunId('')
          setShowInspector(false)
          if (wsTarget) setComposerWsId(wsTarget)
          setMobileTab('thread')
        }
        if (p.refresh === true || p.run_id || p.split_run_id) {
          scheduleGlobal('workspaces')
          scheduleGlobal('runs')
          scheduleGlobal('approvals')
        }
      } else if (ev.type.startsWith('run.') || ev.type.startsWith('subagent.') || ev.type === 'diff.updated') {
        scheduleGlobal('runs')
      }
    },
  })

  // Command palette bridge events
  useEffect(() => {
    const onNew = () => {
      setActiveRunId('')
      setSplitRunId('')
      setShowInspector(false)
      setMobileTab('thread')
    }
    const onInbox = () => {
      setRightTab('inbox')
      setShowInspector(true)
      setMobileTab('inbox')
    }
    window.addEventListener('aiui-code:new-run', onNew)
    window.addEventListener('aiui-code:open-inbox', onInbox)
    return () => {
      window.removeEventListener('aiui-code:new-run', onNew)
      window.removeEventListener('aiui-code:open-inbox', onInbox)
    }
  }, [])

  const primary = useRunStream(activeRunId)
  const secondary = useRunStream(splitRunId)

  const handleSelectRun = (runId: string, split: boolean) => {
    if (split && activeRunId && runId !== activeRunId) {
      setSplitRunId((prev) => (prev === runId ? '' : runId))
    } else {
      setActiveRunId(runId)
      if (splitRunId === runId) setSplitRunId('')
    }
    setMobileTab('thread')
    void codeApi.markRead(runId).then(() => runsData.refresh()).catch(() => {})
  }

  const handleTogglePin = async (run: RunRecord) => {
    await codeApi.updateRun(run.id, { is_pinned: !run.is_pinned })
    await runsData.refresh()
  }

  const handleToggleArchive = async (run: RunRecord) => {
    await codeApi.updateRun(run.id, { archived: !run.archived })
    if (!run.archived && activeRunId === run.id) {
      setActiveRunId('')
      setShowInspector(false)
    }
    await runsData.refresh()
  }

  const handleDeleteRun = async (runId: string) => {
    await codeApi.deleteRun(runId)
    if (activeRunId === runId) {
      setActiveRunId('')
      setShowInspector(false)
    }
    if (splitRunId === runId) setSplitRunId('')
    await runsData.refresh()
  }

  const handleCreateRun = async (payload: {
    workspace_id: string
    prompt: string
    engine: string
    model: string
    mode: 'safe' | 'plan' | 'auto'
    subagent_mode?: 'background' | 'foreground'
    worktree: boolean
  }) => {
    const created = await codeApi.createRun(payload)
    await runsData.refresh()
    setActiveRunId(created.id)
    setMobileTab('thread')
  }

  const handleAddWorkspace = async (path: string) => {
    await codeApi.addWorkspace(path)
    await wsData.refresh()
  }

  const handleRemoveWorkspace = async (workspaceId: string) => {
    await codeApi.removeWorkspace(workspaceId)
    await wsData.refresh()
  }

  const openInlineNewTask = (wsId?: string) => {
    setActiveRunId('')
    setSplitRunId('')
    setShowInspector(false)
    setComposerNonce((n) => n + 1)
    if (wsId) setComposerWsId(wsId)
    setMobileTab('thread')
  }

  const shellClasses = [
    'ac-shell',
    `ac-mobile-${mobileTab}`,
    !sidebarOpen ? 'ac-sidebar-collapsed' : '',
    !showInspector ? 'ac-inspector-hidden' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={shellClasses} data-testid="aiui-code-workspace">
      <nav className="ac-mobile-tabs" aria-label="Workspace sections">
        {(['runs', 'thread', 'diff', 'inbox'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            className={`ac-mobile-tab ${mobileTab === tab ? 'is-active' : ''}`}
            onClick={() => {
              setMobileTab(tab)
              if (tab === 'diff' || tab === 'inbox') {
                setRightTab(tab)
                setShowInspector(true)
              }
            }}
          >
            {tab === 'runs'
              ? 'Tasks'
              : tab === 'thread'
                ? 'Chat'
                : tab === 'inbox' && pendingCount > 0
                  ? `Inbox (${pendingCount})`
                  : tab[0].toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>

      {sidebarOpen && (
        <div className="ac-col-sidebar">
          <WorkspaceSidebar
            workspaces={workspaces}
            runs={runs}
            allowWebAdd={allowWebAdd}
            activeRunId={activeRunId}
            splitRunId={splitRunId}
            pendingApprovals={pendingCount}
            onSelectRun={handleSelectRun}
            onDeleteRun={handleDeleteRun}
            onTogglePin={handleTogglePin}
            onToggleArchive={handleToggleArchive}
            showArchived={showArchived}
            onToggleShowArchived={() => setShowArchived((v) => !v)}
            onNewRun={openInlineNewTask}
            onAddWorkspace={handleAddWorkspace}
            onRemoveWorkspace={handleRemoveWorkspace}
            onOpenInbox={() => {
              setRightTab('inbox')
              setShowInspector(true)
              setMobileTab('inbox')
            }}
            onOpenTerminal={() => {
              setRightTab('terminal')
              setShowInspector(true)
              setMobileTab('diff')
            }}
            onToggleCollapse={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <main className={`ac-col-main ${splitRunId ? 'is-split' : ''}`}>
        {primary.run ? (
          <RunThread
            run={primary.run}
            events={primary.events}
            subagents={primary.subagents}
            queued={primary.queued}
            diff={primary.diff}
            checkpoints={primary.checkpoints}
            pendingApprovals={pendingCount}
            terminalEnabled={terminalEnabled}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((v) => !v)}
            inspectorOpen={showInspector}
            onToggleInspector={() => setShowInspector((v) => !v)}
            onRefresh={() => {
              void primary.refresh()
              void runsData.refresh()
            }}
            onOpenDiff={() => {
              setRightTab('diff')
              setShowInspector(true)
              setMobileTab('diff')
            }}
            onOpenTerminal={() => {
              setRightTab('terminal')
              setShowInspector(true)
              setMobileTab('diff')
            }}
            onOpenInbox={() => {
              setRightTab('inbox')
              setShowInspector(true)
              setMobileTab('inbox')
            }}
          />
        ) : (
          <div className="ac-welcome-shell">
            <header className="ac-canvas-bar ac-canvas-bar-minimal">
              <div className="ac-canvas-bar-left">
                {!sidebarOpen && (
                  <button
                    type="button"
                    className="ac-icon-btn"
                    aria-label="Show sidebar"
                    title="Show sidebar"
                    onClick={() => setSidebarOpen(true)}
                  >
                    <IconPanelLeft size={15} />
                  </button>
                )}
                <span className="ac-session-label">New session</span>
              </div>
              <div className="ac-canvas-bar-right">
                {pendingCount > 0 && (
                  <button
                    type="button"
                    className="ac-bar-btn is-attention"
                    onClick={() => {
                      setRightTab('inbox')
                      setShowInspector(true)
                    }}
                  >
                    <IconInbox size={13} />
                    <span>Inbox ({pendingCount})</span>
                  </button>
                )}
              </div>
            </header>
            <NewTaskComposer
              key={composerNonce}
              workspaces={workspaces}
              engines={engines}
              defaultWorkspaceId={composerWsId || workspaces[0]?.id}
              onCreate={handleCreateRun}
            />
          </div>
        )}

        {splitRunId && secondary.run && (
          <div className="ac-split-pane">
            <div className="ac-split-bar">
              <span>Comparing: {secondary.run.title}</span>
              <button type="button" className="ac-btn ac-btn-ghost ac-btn-xs" onClick={() => setSplitRunId('')}>
                Close split
              </button>
            </div>
            <RunThread
              run={secondary.run}
              events={secondary.events}
              subagents={secondary.subagents}
              queued={secondary.queued}
              checkpoints={secondary.checkpoints}
              onRefresh={() => {
                void secondary.refresh()
                void runsData.refresh()
              }}
            />
          </div>
        )}
      </main>

      {showInspector && (
        <section className="ac-col-right" aria-label="Changes, Inbox, and Terminal">
          <div className="ac-right-tabs" role="tablist">
            <div className="ac-tab-group">
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'diff'}
                className={`ac-tab ${rightTab === 'diff' ? 'is-active' : ''}`}
                onClick={() => setRightTab('diff')}
              >
                <IconFileDiff size={13} />
                <span>Changes{primary.run ? ` (${primary.run.changed_files})` : ''}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'inbox'}
                className={`ac-tab ${rightTab === 'inbox' ? 'is-active' : ''}`}
                onClick={() => setRightTab('inbox')}
              >
                <IconInbox size={13} />
                <span>Inbox{pendingCount > 0 ? ` (${pendingCount})` : ''}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'terminal'}
                className={`ac-tab ${rightTab === 'terminal' ? 'is-active' : ''}`}
                onClick={() => setRightTab('terminal')}
              >
                <IconTerminal size={13} />
                <span>Terminal</span>
              </button>
            </div>
            <button
              type="button"
              className="ac-icon-btn"
              aria-label="Hide right panel"
              title="Close inspector"
              onClick={() => setShowInspector(false)}
            >
              <IconClose size={14} />
            </button>
          </div>

          <div className="ac-right-body">
            {rightTab === 'diff' && primary.run && (
              <DiffReviewPane
                run={primary.run}
                diff={primary.diff}
                onRefresh={() => {
                  void primary.refresh()
                  void runsData.refresh()
                }}
                onCommentsSent={() => {
                  void primary.refresh()
                  void runsData.refresh()
                }}
              />
            )}
            {rightTab === 'diff' && !primary.run && (
              <div className="ac-empty-panel">
                <strong>Live File Changes</strong>
                <p>Select or start a task to review line-by-line diffs, comment inline, commit, or merge.</p>
              </div>
            )}
            {rightTab === 'inbox' && (
              <InboxDrawer
                approvals={approvals}
                runs={runs}
                onRefresh={() => {
                  void approvalsData.refresh()
                  void runsData.refresh()
                  void primary.refresh()
                }}
                onSelectRun={(id) => handleSelectRun(id, false)}
              />
            )}
            {rightTab === 'terminal' && (
              <TerminalPane
                workspaceId={primary.run?.workspace_id ?? workspaces[0]?.id ?? ''}
                terminalEnabled={terminalEnabled}
                events={primary.events}
              />
            )}
          </div>
        </section>
      )}

      {modalWsId !== null && (
        <NewRunModal
          workspaces={workspaces}
          engines={engines}
          defaultWorkspaceId={modalWsId || workspaces[0]?.id}
          onClose={() => setModalWsId(null)}
          onCreate={handleCreateRun}
        />
      )}
    </div>
  )
}
