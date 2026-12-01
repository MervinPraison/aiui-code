import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Markdown, notify } from '@aiui/sdk'
import { codeApi } from '../api'
import type { CheckpointItem, DiffSummary, RunEvent, RunRecord, SubagentRecord } from '../types'
import {
  IconArrowUp,
  IconCode,
  IconCopy,
  IconFileDiff,
  IconPanelLeft,
  IconPanelRight,
  IconRefresh,
  IconStop,
} from './Icons'
import { RunOverviewCard } from './RunOverviewCard'
import { SubagentsPanel } from './SubagentsPanel'

interface RunThreadProps {
  run: RunRecord
  events: RunEvent[]
  subagents?: SubagentRecord[]
  diff?: DiffSummary | null
  checkpoints: CheckpointItem[]
  pendingApprovals?: number
  terminalEnabled?: boolean
  onRefresh: () => void
  onOpenDiff?: () => void
  onOpenTerminal?: () => void
  onOpenInbox?: () => void
  sidebarOpen?: boolean
  onToggleSidebar?: () => void
  inspectorOpen?: boolean
  onToggleInspector?: () => void
}

const MODE_LABELS: Record<string, string> = {
  safe: 'Ask before edits',
  plan: 'Plan only',
  auto: 'Auto-apply',
}

function summarizeToolEvent(ev: RunEvent): { title: string; badge: string } {
  const tool = String(ev.payload.tool || 'action')
  const args = (ev.payload.arguments ?? {}) as Record<string, unknown>
  const out = String(ev.payload.output || '')
  if (ev.type === 'tool.call') {
    if (tool === 'list_workspace_files') {
      const dir = String(args.rel_dir || '.')
      return { title: `Listed files in ${dir === '.' || !dir ? 'workspace root' : dir}`, badge: 'Inspect' }
    }
    if (tool === 'read_workspace_file') {
      return { title: `Read ${String(args.path || 'file')}`, badge: 'Read' }
    }
    if (tool === 'search_workspace_files') {
      return { title: `Searched for "${String(args.query || '')}"`, badge: 'Search' }
    }
    if (tool === 'write_workspace_file') {
      return { title: `Write ${String(args.path || 'file')}`, badge: 'Write' }
    }
    if (tool === 'edit_workspace_file') {
      return { title: `Edit ${String(args.path || 'file')}`, badge: 'Edit' }
    }
    return { title: `Ran ${tool}`, badge: 'Tool' }
  }
  return { title: out || `${tool} completed`, badge: ev.payload.approved === false ? 'Denied' : 'Done' }
}

export function RunThread({
  run,
  events,
  subagents = [],
  diff = null,
  checkpoints,
  pendingApprovals = 0,
  terminalEnabled = false,
  onRefresh,
  onOpenDiff,
  onOpenTerminal,
  onOpenInbox,
  sidebarOpen = true,
  onToggleSidebar,
  inspectorOpen,
  onToggleInspector,
}: RunThreadProps) {
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [overviewDismissed, setOverviewDismissed] = useState(false)
  const [subPanelOpen, setSubPanelOpen] = useState(false)
  const endRef = useRef<HTMLDivElement | null>(null)
  const activeSubagents = useMemo(() => subagents.filter((s) => s.status === 'running').length, [subagents])
  const showSubPanel = subPanelOpen || activeSubagents > 0

  const streamingText = useMemo(() => {
    let lastCompletedIdx = -1
    for (let i = events.length - 1; i >= 0; i--) {
      if (events[i].type === 'message.completed') {
        lastCompletedIdx = i
        break
      }
    }
    const chunks: string[] = []
    for (let i = lastCompletedIdx + 1; i < events.length; i++) {
      if (events[i].type === 'message.delta') {
        chunks.push(String(events[i].payload.text || ''))
      }
    }
    return chunks.join('')
  }, [events])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [events.length, streamingText])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    setBusy(true)
    try {
      if (run.status === 'running') {
        await codeApi.steer(run.id, input.trim())
        notify('Steering queued', { description: run.title })
      } else {
        await codeApi.sendMessage(run.id, input.trim())
      }
      setInput('')
      onRefresh()
    } catch (err) {
      notify('Failed to send', { description: String(err), type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const handleRetry = async () => {
    setBusy(true)
    try {
      await codeApi.retryRun(run.id)
      notify('Retrying task', { description: run.title })
      onRefresh()
    } catch (err) {
      notify('Retry failed', { description: String(err), type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const handleApprovePlan = async () => {
    setBusy(true)
    try {
      await codeApi.sendMessage(run.id, 'Plan approved — implement the approved plan now.', [], 'safe')
      notify('Plan approved', { description: 'Switched task to safe execution mode' })
      onRefresh()
    } catch (err) {
      notify('Execution failed to start', { description: String(err), type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const handleCopyCli = async () => {
    const cmd = `cd ${JSON.stringify(run.cwd)} && praisonai code --session ${run.session_id}`
    try {
      await navigator.clipboard.writeText(cmd)
      notify('CLI attach command copied', { description: cmd })
    } catch {
      notify('CLI attach command', { description: cmd })
    }
  }

  const handleStop = async () => {
    try {
      await codeApi.interrupt(run.id)
      onRefresh()
    } catch (err) {
      notify('Interrupt failed', { description: String(err), type: 'error' })
    }
  }

  const handleRestore = async (cpId: string) => {
    if (!window.confirm(`Restore files to checkpoint ${cpId}?`)) return
    try {
      await codeApi.restoreCheckpoint(run.id, cpId)
      notify('Checkpoint restored', { description: cpId })
      onRefresh()
    } catch (err) {
      notify('Restore failed', { description: String(err), type: 'error' })
    }
  }

  return (
    <div className="ac-thread" data-testid={`run-thread-${run.id}`}>
      <header className="ac-canvas-bar">
        <div className="ac-canvas-bar-left" title={run.cwd}>
          {!sidebarOpen && onToggleSidebar && (
            <button
              type="button"
              className="ac-icon-btn"
              aria-label="Show sidebar"
              title="Show sidebar"
              onClick={onToggleSidebar}
            >
              <IconPanelLeft size={15} />
            </button>
          )}
          <span className="ac-crumb-ws">{run.workspace_name}</span>
          <span className="ac-crumb-sep" aria-hidden="true">/</span>
          <span className={`ac-dot ac-dot-${run.status}`} aria-hidden="true" />
          <h3 className="ac-crumb-title">{run.title}</h3>
        </div>
        <div className="ac-canvas-bar-right">
          <button
            type="button"
            className={`ac-bar-btn ${activeSubagents > 0 ? 'is-working' : showSubPanel ? 'is-active' : ''}`}
            data-testid="subagents-toggle-btn"
            title="View or spawn background/foreground sub-agents"
            onClick={() => setSubPanelOpen((v) => !v)}
          >
            <span
              className={`ac-dot ${activeSubagents > 0 ? 'ac-dot-running' : 'ac-dot-completed'}`}
              aria-hidden="true"
            />
            <span>
              {activeSubagents > 0
                ? `${activeSubagents} ${activeSubagents === 1 ? 'agent' : 'agents'} working`
                : subagents.length > 0
                  ? `Sub-agents (${subagents.length})`
                  : 'Sub-agents'}
            </span>
          </button>
          {(run.status === 'failed' || run.status === 'interrupted') && (
            <button
              type="button"
              className="ac-bar-btn"
              disabled={busy}
              onClick={() => void handleRetry()}
            >
              <IconRefresh size={13} />
              <span>Retry</span>
            </button>
          )}
          <button
            type="button"
            className="ac-bar-btn"
            title="Copy terminal attach command for this task"
            onClick={() => void handleCopyCli()}
          >
            <IconCopy size={13} />
            <span>Copy CLI</span>
          </button>
          {onOpenDiff && (
            <button type="button" className="ac-bar-btn" onClick={onOpenDiff}>
              <IconFileDiff size={13} />
              <span>Changes ({run.changed_files})</span>
              {(run.additions > 0 || run.deletions > 0) && (
                <span className="ac-meta-diff">
                  <span className="ac-add">+{run.additions}</span>
                  <span className="ac-del">-{run.deletions}</span>
                </span>
              )}
            </button>
          )}
          {run.status === 'running' && (
            <button type="button" className="ac-bar-btn is-danger" onClick={() => void handleStop()}>
              <IconStop size={12} />
              <span>Stop</span>
            </button>
          )}
          {onToggleInspector && (
            <button
              type="button"
              className={`ac-icon-btn ${inspectorOpen ? 'is-active' : ''}`}
              aria-label={inspectorOpen ? 'Hide inspector panel' : 'Show inspector panel'}
              title={inspectorOpen ? 'Hide inspector' : 'Show inspector'}
              onClick={onToggleInspector}
            >
              <IconPanelRight size={15} />
            </button>
          )}
        </div>
      </header>

      <div className="ac-thread-stage">
        <div className="ac-events-scroll">
          <div className="ac-events-inner">
            <div className="ac-run-subbar">
            <span className="ac-sub-tag">{run.engine}</span>
            {run.branch && <span className="ac-sub-tag ac-mono">{run.branch.replace(/^praisonai\//, '')}</span>}
            <span className="ac-sub-tag">{MODE_LABELS[run.mode] ?? run.mode}</span>
            <span className="ac-sub-tag">
              Sub-agents: {run.subagent_mode === 'foreground' ? 'Foreground' : 'Background'}
            </span>
            {run.is_worktree && <span className="ac-sub-tag">Isolated worktree</span>}
            {checkpoints.length > 0 && (
              <span className="ac-sub-snapshots" aria-label="Checkpoints">
                {checkpoints.slice(0, 3).map((cp) => (
                  <button
                    key={cp.id}
                    type="button"
                    className="ac-undo-pill"
                    title={`Restore ${cp.message || cp.id}`}
                    onClick={() => void handleRestore(cp.id)}
                  >
                    Undo {cp.id.slice(0, 7)}
                  </button>
                ))}
              </span>
            )}
          </div>

          {events.map((ev) => {
            if (ev.type === 'message.user') {
              return (
                <div key={ev.seq} id={`turn-${ev.seq}`} className="ac-prose-user">
                  <div className="ac-user-text">{String(ev.payload.text || '')}</div>
                </div>
              )
            }
            if (ev.type === 'message.completed') {
              return (
                <article key={ev.seq} className="ac-prose-assistant">
                  <Markdown>{String(ev.payload.text || '')}</Markdown>
                </article>
              )
            }
            if (ev.type === 'step.thinking') {
              return (
                <div key={ev.seq} className="ac-step-inline">
                  <span className="ac-step-tag">Status</span>
                  <span>{String(ev.payload.text || 'Working…')}</span>
                </div>
              )
            }
            if (ev.type === 'tool.call' || ev.type === 'tool.result') {
              const info = summarizeToolEvent(ev)
              return (
                <details key={ev.seq} className="ac-step-details">
                  <summary>
                    <IconCode size={13} className="ac-step-icon" />
                    <span className="ac-step-tag">{info.badge}</span>
                    <span className="ac-step-title">{info.title}</span>
                  </summary>
                  <pre className="ac-pre ac-step-json">{JSON.stringify(ev.payload, null, 2)}</pre>
                </details>
              )
            }
            if (ev.type === 'subagent.started' || ev.type === 'subagent.completed' || ev.type === 'subagent.failed') {
              const s = (ev.payload.subagent ?? {}) as Record<string, unknown>
              const sname = String(s.name || 'sub-agent')
              const smode = String(s.mode || 'background')
              const stask = String(s.task || '')
              const label =
                ev.type === 'subagent.started'
                  ? `Started ${smode} sub-agent "${sname}": ${stask}`
                  : ev.type === 'subagent.completed'
                    ? `Sub-agent "${sname}" finished`
                    : `Sub-agent "${sname}" failed: ${String(ev.payload.error || s.error || 'error')}`
              return (
                <button
                  key={ev.seq}
                  type="button"
                  className="ac-step-inline ac-step-clickable"
                  onClick={() => setSubPanelOpen(true)}
                >
                  <span className="ac-step-tag">Sub-agent</span>
                  <span>{label}</span>
                </button>
              )
            }
            if (ev.type === 'run.steered') {
              return (
                <div key={ev.seq} className="ac-banner">
                  Live guidance queued: {String(ev.payload.instruction || '')}
                </div>
              )
            }
            if (ev.type === 'run.failed') {
              return (
                <div key={ev.seq} className="ac-error-card" role="alert">
                  <div>
                    <strong>Task could not complete</strong>
                    <p>{String(ev.payload.error || 'Unknown error')}</p>
                  </div>
                  <button
                    type="button"
                    className="ac-btn ac-btn-primary ac-btn-xs"
                    disabled={busy}
                    onClick={() => void handleRetry()}
                  >
                    Retry Task
                  </button>
                </div>
              )
            }
            return null
          })}

          {run.status === 'running' && !streamingText && (
            <div className="ac-working-pill" role="status">
              <span className="ac-dot ac-dot-running" aria-hidden="true" />
              <span>{run.engine} is working…</span>
            </div>
          )}

          {streamingText && (
            <article className="ac-prose-assistant is-streaming" data-testid="streaming-message">
              <Markdown>{streamingText}</Markdown>
            </article>
          )}

          {run.mode === 'plan' && run.status === 'completed' && (
            <div className="ac-plan-banner" data-testid="plan-approve-banner">
              <span>Plan is ready for your approval.</span>
              <button
                type="button"
                className="ac-btn ac-btn-primary ac-btn-xs"
                disabled={busy}
                onClick={() => void handleApprovePlan()}
              >
                Approve Plan &amp; Execute
              </button>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      {!inspectorOpen && !overviewDismissed && onOpenDiff && (
        <RunOverviewCard
          run={run}
          events={events}
          diff={diff}
          checkpoints={checkpoints}
          subagents={subagents}
          pendingApprovals={pendingApprovals}
          terminalEnabled={terminalEnabled}
          onOpenDiff={onOpenDiff}
          onOpenTerminal={onOpenTerminal ?? onOpenDiff}
          onOpenInbox={onOpenInbox ?? onOpenDiff}
          onOpenSubagents={() => setSubPanelOpen(true)}
          onDismiss={() => setOverviewDismissed(true)}
        />
      )}
      </div>

      {showSubPanel && (
        <SubagentsPanel
          run={run}
          subagents={subagents}
          onRefresh={onRefresh}
          onClose={() => setSubPanelOpen(false)}
        />
      )}

      <div className="ac-thread-composer-wrap">
        <form className="ac-thread-composer" onSubmit={(e) => void handleSubmit(e)}>
          <input
            type="text"
            className="ac-thread-input"
            placeholder={
              run.status === 'running'
                ? 'Guide this agent mid-flight…'
                : 'Ask anything, follow up, or request a change…'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            className="ac-send-circle"
            aria-label={run.status === 'running' ? 'Guide' : 'Send'}
            title={run.status === 'running' ? 'Send guidance' : 'Send follow-up'}
            disabled={busy || !input.trim()}
          >
            <IconArrowUp size={15} />
          </button>
        </form>
      </div>
    </div>
  )
}
