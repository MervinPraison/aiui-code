import { useMemo, useState, type FormEvent } from 'react'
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

export function RunThread({ run, events, checkpoints, onRefresh, onOpenDiff }: RunThreadProps) {
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)

  // Accumulate live streaming tokens arriving after the latest completed message.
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

  const handleApprovePlan = async () => {
    setBusy(true)
    try {
      await codeApi.sendMessage(run.id, 'Plan approved — implement the approved plan now.', [], 'safe')
      notify('Plan approved', { description: 'Switched run to safe execution mode' })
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
        <div className="ac-thread-title" title={run.cwd}>
          <span className={`ac-dot ac-dot-${run.status}`} aria-hidden="true" />
          <h3>{run.title}</h3>
          <span className="ac-chip">{run.engine}</span>
          {run.branch && <span className="ac-chip">{run.branch}</span>}
          <span className="ac-chip">{run.mode}</span>
          {run.is_worktree && <span className="ac-chip">worktree</span>}
        </div>
        <div className="ac-btn-row">
          <button
            type="button"
            className="ac-btn ac-btn-xs"
            title="Copy terminal attach command for this run"
            onClick={() => void handleCopyCli()}
          >
            Copy CLI
          </button>
          {onOpenDiff && (
            <button type="button" className="ac-btn ac-btn-xs" onClick={onOpenDiff}>
              Diff ({run.changed_files})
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
          <span className="ac-muted">Checkpoints:</span>
          {checkpoints.slice(0, 5).map((cp) => (
            <button
              key={cp.id}
              type="button"
              className="ac-btn ac-btn-xs"
              title={`Restore ${cp.message || cp.id}`}
              onClick={() => void handleRestore(cp.id)}
            >
              Restore {cp.id.slice(0, 8)}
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
                <pre className="ac-pre">{String(ev.payload.text || '')}</pre>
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
                <summary>Thinking</summary>
                <p>{String(ev.payload.text || '')}</p>
              </details>
            )
          }
          if (ev.type === 'tool.call' || ev.type === 'tool.result') {
            return (
              <details key={ev.seq} className="ac-step">
                <summary>
                  {ev.type === 'tool.call' ? 'Tool' : 'Result'}: {String(ev.payload.tool || 'action')}
                </summary>
                <pre className="ac-pre">{JSON.stringify(ev.payload, null, 2)}</pre>
              </details>
            )
          }
          if (ev.type === 'run.steered') {
            return (
              <div key={ev.seq} className="ac-banner">
                Steered mid-flight: {String(ev.payload.instruction || '')}
              </div>
            )
          }
          if (ev.type === 'run.failed') {
            return (
              <div key={ev.seq} className="ac-error" role="alert">
                Run failed: {String(ev.payload.error || 'Unknown error')}
              </div>
            )
          }
          return null
        })}

        {streamingText && (
          <div className="ac-msg ac-msg-assistant ac-msg-streaming" data-testid="streaming-message">
            <div className="ac-msg-label">{run.engine} · streaming…</div>
            <Markdown>{streamingText}</Markdown>
          </div>
        )}

        {run.mode === 'plan' && run.status === 'completed' && (
          <div className="ac-plan-banner" data-testid="plan-approve-banner">
            <span>Plan ready for review.</span>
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
      </div>

      <form className="ac-composer" onSubmit={(e) => void handleSubmit(e)}>
        <input
          type="text"
          className="ac-input"
          placeholder={run.status === 'running' ? 'Steer this running agent mid-flight…' : 'Send a follow-up instruction…'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="ac-btn ac-btn-primary" disabled={busy || !input.trim()}>
          {run.status === 'running' ? 'Steer' : 'Send'}
        </button>
      </form>
    </div>
  )
}
