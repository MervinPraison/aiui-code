import { useCallback, useEffect, useRef, useState } from 'react'
import { notifications, notify, useLiveData } from '@aiui/sdk'
import { codeApi } from './api'
import { InboxDrawer } from './components/InboxDrawer'
import { NewRunModal } from './components/NewRunModal'
import { RunThread } from './components/RunThread'
import { TerminalPane } from './components/TerminalPane'
import { WorkspaceSidebar } from './components/WorkspaceSidebar'
import { DiffReviewPane } from './diff/DiffReviewPane'
import type { CheckpointItem, DiffSummary, PendingApproval, RunEvent, RunRecord } from './types'

type RightTab = 'diff' | 'inbox' | 'terminal'
type MobileTab = 'runs' | 'thread' | 'diff' | 'inbox'

function useRunStream(runId: string) {
  const [run, setRun] = useState<RunRecord | null>(null)
  const [events, setEvents] = useState<RunEvent[]>([])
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
      setDiff(diffRes)
      setCheckpoints(cpRes.checkpoints)
    } catch {
      // Retain last good state on transient error.
    }
  }, [runId])

  useEffect(() => {
    if (!runId) {
      setRun(null)
      setEvents([])
      setDiff(null)
      setCheckpoints([])
      return
    }
    void refresh()
    let closed = false
    let sock: WebSocket | null = null
    void codeApi
      .openRunSocket(runId, 0)
      .then((ws) => {
        if (closed) {
          ws.close()
          return
        }
        sock = ws
        ws.addEventListener('message', (msg) => {
          try {
            const ev = JSON.parse(String(msg.data)) as RunEvent
            setEvents((prev) => (prev.some((x) => x.seq === ev.seq) ? prev : [...prev, ev]))
            if (ev.type === 'run.completed' || ev.type === 'run.failed' || ev.type === 'run.interrupted' || ev.type === 'diff.updated') {
              void refresh()
            }
          } catch {
            // Ignore malformed frame.
          }
        })
      })
      .catch(() => {})

    return () => {
      closed = true
      sock?.close()
    }
  }, [refresh, runId])

  return { run, events, diff, checkpoints, refresh }
}

export function CodeWorkspacePage() {
  const wsData = useLiveData('code:workspaces', (signal) => codeApi.workspaces(signal), { intervalMs: 15_000 })
  const runsData = useLiveData('code:runs', (signal) => codeApi.runs(undefined, signal), { intervalMs: 5_000 })
  const enginesData = useLiveData('code:engines', (signal) => codeApi.engines(signal), { intervalMs: 60_000 })
  const healthData = useLiveData('code:health', (signal) => codeApi.health(signal), { intervalMs: 15_000 })
  const approvalsData = useLiveData('code:approvals', (signal) => codeApi.approvals(undefined, signal), { intervalMs: 5_000 })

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
  const [splitRunId, setSplitRunId] = useState('')
  const [rightTab, setRightTab] = useState<RightTab>('diff')
  const [mobileTab, setMobileTab] = useState<MobileTab>('runs')
  const [newRunWsId, setNewRunWsId] = useState<string | null>(null)

  useEffect(() => {
    if (!activeRunId && runs.length > 0) {
      setActiveRunId(runs[0].id)
    }
  }, [activeRunId, runs])

  // Keep latest refresh functions in a ref so the global WS opens once and never drops frames.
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

  // Global WS feed: syncs approval requests, live runs, and CLI/MCP ui.control commands.
  useEffect(() => {
    let closed = false
    let sock: WebSocket | null = null
    void codeApi
      .openGlobalSocket()
      .then((ws) => {
        if (closed) {
          ws.close()
          return
        }
        sock = ws
        ws.addEventListener('message', (msg) => {
          try {
            const ev = JSON.parse(String(msg.data)) as RunEvent
            if (ev.type === 'approval.requested') {
              const tool = String(ev.payload.tool_name || 'tool')
              notify('Approval required', { description: `${tool} requested in run ${ev.run_id}` })
              notifications.push({
                title: `Approval needed: ${tool}`,
                type: 'warning',
                category: 'code-approval',
              })
              void refreshersRef.current.approvals()
            } else if (ev.type === 'approval.resolved') {
              void refreshersRef.current.approvals()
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
                if (p.tab === 'diff' || p.tab === 'inbox') setMobileTab(p.tab)
              }
              if (p.open_new_run === true) {
                const wsTarget = typeof p.workspace_id === 'string' && p.workspace_id ? p.workspace_id : ''
                setNewRunWsId(wsTarget)
              }
              if (p.refresh === true || p.run_id || p.split_run_id) {
                void refreshersRef.current.workspaces()
                void refreshersRef.current.runs()
                void refreshersRef.current.approvals()
              }
            } else if (ev.type.startsWith('run.') || ev.type === 'diff.updated') {
              void refreshersRef.current.runs()
            }
          } catch {
            // Ignore malformed frame.
          }
        })
      })
      .catch(() => {})
    return () => {
      closed = true
      sock?.close()
    }
  }, [])

  // Command palette bridge events
  useEffect(() => {
    const onNew = () => setNewRunWsId(workspaces[0]?.id ?? '')
    const onInbox = () => {
      setRightTab('inbox')
      setMobileTab('inbox')
    }
    window.addEventListener('aiui-code:new-run', onNew)
    window.addEventListener('aiui-code:open-inbox', onInbox)
    return () => {
      window.removeEventListener('aiui-code:new-run', onNew)
      window.removeEventListener('aiui-code:open-inbox', onInbox)
    }
  }, [workspaces])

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
  }

  const handleCreateRun = async (payload: {
    workspace_id: string
    prompt: string
    engine: string
    model: string
    mode: 'safe' | 'plan' | 'auto'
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

  return (
    <div className={`ac-shell ac-mobile-${mobileTab}`} data-testid="aiui-code-workspace">
      <nav className="ac-mobile-tabs" aria-label="Workspace sections">
        {(['runs', 'thread', 'diff', 'inbox'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            className={`ac-mobile-tab ${mobileTab === tab ? 'is-active' : ''}`}
            onClick={() => {
              setMobileTab(tab)
              if (tab === 'diff' || tab === 'inbox') setRightTab(tab)
            }}
          >
            {tab === 'inbox' && pendingCount > 0 ? `Inbox (${pendingCount})` : tab[0].toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>

      <div className="ac-col-sidebar">
        <WorkspaceSidebar
          workspaces={workspaces}
          runs={runs}
          allowWebAdd={allowWebAdd}
          activeRunId={activeRunId}
          splitRunId={splitRunId}
          pendingApprovals={pendingCount}
          onSelectRun={handleSelectRun}
          onNewRun={(wsId) => setNewRunWsId(wsId ?? workspaces[0]?.id ?? '')}
          onAddWorkspace={handleAddWorkspace}
          onRemoveWorkspace={handleRemoveWorkspace}
          onOpenInbox={() => {
            setRightTab('inbox')
            setMobileTab('inbox')
          }}
        />
      </div>

      <main className={`ac-col-main ${splitRunId ? 'is-split' : ''}`}>
        {primary.run ? (
          <RunThread
            run={primary.run}
            events={primary.events}
            checkpoints={primary.checkpoints}
            onRefresh={() => {
              void primary.refresh()
              void runsData.refresh()
            }}
            onOpenDiff={() => {
              setRightTab('diff')
              setMobileTab('diff')
            }}
          />
        ) : (
          <div className="ac-empty-center">
            <h2>PraisonAI Code Workspace</h2>
            <p className="ac-muted">
              Launch parallel coding agents across local folders and isolated git worktrees. Cmd/Ctrl-click a second run to compare side-by-side.
            </p>
            <button
              type="button"
              className="ac-btn ac-btn-primary"
              disabled={workspaces.length === 0}
              onClick={() => setNewRunWsId(workspaces[0]?.id ?? '')}
            >
              + New Agent Run
            </button>
          </div>
        )}

        {splitRunId && secondary.run && (
          <div className="ac-split-pane">
            <div className="ac-split-bar">
              <span>Split comparison: {secondary.run.title}</span>
              <button type="button" className="ac-btn ac-btn-xs" onClick={() => setSplitRunId('')}>
                Close split
              </button>
            </div>
            <RunThread
              run={secondary.run}
              events={secondary.events}
              checkpoints={secondary.checkpoints}
              onRefresh={() => {
                void secondary.refresh()
                void runsData.refresh()
              }}
            />
          </div>
        )}
      </main>

      <section className="ac-col-right" aria-label="Diff review, Inbox, and Terminal">
        <div className="ac-right-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'diff'}
            className={`ac-tab ${rightTab === 'diff' ? 'is-active' : ''}`}
            onClick={() => setRightTab('diff')}
          >
            Diff{primary.run ? ` (${primary.run.changed_files})` : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'inbox'}
            className={`ac-tab ${rightTab === 'inbox' ? 'is-active' : ''}`}
            onClick={() => setRightTab('inbox')}
          >
            Inbox{pendingCount > 0 ? ` (${pendingCount})` : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === 'terminal'}
            className={`ac-tab ${rightTab === 'terminal' ? 'is-active' : ''}`}
            onClick={() => setRightTab('terminal')}
          >
            Terminal
          </button>
        </div>

        <div className="ac-right-body">
          {rightTab === 'diff' && primary.run && (
            <DiffReviewPane
              run={primary.run}
              diff={primary.diff}
              onRefresh={() => void primary.refresh()}
              onCommentsSent={() => {
                void primary.refresh()
                void runsData.refresh()
              }}
            />
          )}
          {rightTab === 'diff' && !primary.run && (
            <div className="ac-empty">Select or start a run to inspect live file diffs.</div>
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

      {newRunWsId !== null && (
        <NewRunModal
          workspaces={workspaces}
          engines={engines}
          defaultWorkspaceId={newRunWsId || workspaces[0]?.id}
          onClose={() => setNewRunWsId(null)}
          onCreate={handleCreateRun}
        />
      )}
    </div>
  )
}
