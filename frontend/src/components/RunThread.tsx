import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Markdown, notify } from '@aiui/sdk'
import { codeApi } from '../api'
import type { CheckpointItem, RunEvent, RunRecord } from '../types'

interface RunThreadProps {
  run: RunRecord
  events: RunEvent[]
  checkpoints: CheckpointItem[]
  onRefresh: () => void
  onOpenDiff?: () => void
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

export function RunThread({ run, events, checkpoints, onRefresh, onOpenDiff }: RunThreadProps) {
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef<HTMLDivElement | null>(null)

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
      <header className="ac-thread-head">
        <div className="ac-thread-info" title={run.cwd}>
          <div className="ac-thread-title-row">
            <span className={`ac-dot ac-dot-${run.status}`} aria-hidden="true" />
            <h3>{run.title}</h3>
          </div>
          <div className="ac-thread-chips">
            <span className="ac-chip">{run.workspace_name}</span>
            <span className="ac-chip">{run.engine}</span>
            {run.branch && <span className="ac-chip ac-chip-mono">{run.branch.replace(/^praisonai\//, '')}</span>}
            <span className="ac-chip">{MODE_LABELS[run.mode] ?? run.mode}</span>
            {run.is_worktree && <span className="ac-chip">Isolated copy</span>}
          </div>
        </div>
        <div className="ac-btn-row">
          {(run.status === 'failed' || run.status === 'interrupted') && (
            <button type="button" className="ac-btn ac-btn-primary ac-btn-xs" disabled={busy} onClick={() => void handleRetry()}>
              Retry
            </button>
          )}
          <button
            type="button"
            className="ac-btn ac-btn-xs"
            title="Copy terminal attach command for this task"
            onClick={() => void handleCopyCli()}
          >
            Copy CLI
          </button>
          {onOpenDiff && (
            <button type="button" className="ac-btn ac-btn-xs" onClick={onOpenDiff}>
              Changes ({run.changed_files})
            </button>
          )}
          {run.status === 'running' && (
            <button type="button" className="ac-btn ac-btn-danger ac-btn-xs" onClick={() => void handleStop()}>
              Stop
            </button>
          )}
        </div>
      </header>

      {checkpoints.length > 0 && (
        <div className="ac-checkpoints" aria-label="Checkpoints">
          <span className="ac-muted">Saved snapshots:</span>
          {checkpoints.slice(0, 5).map((cp) => (
            <button
              key={cp.id}
              type="button"
              className="ac-btn ac-btn-xs"
              title={`Restore ${cp.message || cp.id}`}
              onClick={() => void handleRestore(cp.id)}
            >
              Undo to {cp.id.slice(0, 8)}
            </button>
          ))}
        </div>
      )}

      <div className="ac-events">
        {events.map((ev) => {
          if (ev.type === 'message.user') {
            return (
              <div key={ev.seq} className="ac-msg ac-msg-user">
                <div className="ac-msg-label">You</div>
                <div className="ac-user-text">{String(ev.payload.text || '')}</div>
              </div>
            )
          }
          if (ev.type === 'message.completed') {
            return (
              <div key={ev.seq} className="ac-msg ac-msg-assistant">
                <div className="ac-msg-label">{run.engine}</div>
                <Markdown>{String(ev.payload.text || '')}</Markdown>
              </div>
            )
          }
          if (ev.type === 'step.thinking') {
            return (
              <details key={ev.seq} className="ac-step">
                <summary>
                  <span className="ac-step-badge">Status</span>
                  <span>{String(ev.payload.text || 'Working…')}</span>
                </summary>
              </details>
            )
          }
          if (ev.type === 'tool.call' || ev.type === 'tool.result') {
            const info = summarizeToolEvent(ev)
            return (
              <details key={ev.seq} className="ac-step">
                <summary>
                  <span className="ac-step-badge">{info.badge}</span>
                  <span>{info.title}</span>
                </summary>
                <pre className="ac-pre ac-step-json">{JSON.stringify(ev.payload, null, 2)}</pre>
              </details>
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
          <div className="ac-msg ac-msg-assistant ac-msg-streaming" data-testid="streaming-message">
            <div className="ac-msg-label">{run.engine} · responding…</div>
            <Markdown>{streamingText}</Markdown>
          </div>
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

      <form className="ac-composer" onSubmit={(e) => void handleSubmit(e)}>
        <input
          type="text"
          className="ac-input"
          placeholder={run.status === 'running' ? 'Guide this agent mid-flight…' : 'Ask a follow-up or request a change…'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="ac-btn ac-btn-primary" disabled={busy || !input.trim()}>
          {run.status === 'running' ? 'Guide' : 'Send'}
        </button>
      </form>
    </div>
  )
}
