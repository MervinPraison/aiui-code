import { useState, type FormEvent } from 'react'
import { Markdown, notify } from '@aiui/sdk'
import { codeApi } from '../api'
import type { RunRecord, SubagentRecord } from '../types'
import { IconArrowUp, IconClose, IconPlus, IconStop } from './Icons'

interface SubagentsPanelProps {
  run: RunRecord
  subagents: SubagentRecord[]
  onRefresh: () => void
  onClose: () => void
}

export function SubagentsPanel({ run, subagents, onRefresh, onClose }: SubagentsPanelProps) {
  const mode: 'background' | 'foreground' = run.subagent_mode === 'foreground' ? 'foreground' : 'background'
  const [name, setName] = useState('researcher')
  const [task, setTask] = useState('')
  const [spawning, setSpawning] = useState(false)
  const [modeBusy, setModeBusy] = useState(false)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [sendingId, setSendingId] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const runningCount = subagents.filter((s) => s.status === 'running').length

  const handleModeChange = async (next: 'background' | 'foreground') => {
    if (next === mode || modeBusy) return
    setModeBusy(true)
    try {
      await codeApi.setSubagentMode(run.id, next)
      notify(
        next === 'background' ? 'Sub-agents set to Background' : 'Sub-agents set to Foreground',
        {
          description:
            next === 'background'
              ? 'Sub-agents run asynchronously so you can keep texting the main agent.'
              : 'Main agent waits for each sub-agent to finish inline.',
        },
      )
      onRefresh()
    } catch (err) {
      notify('Could not switch sub-agent mode', { description: String(err), type: 'error' })
    } finally {
      setModeBusy(false)
    }
  }

  const handleSpawn = async (e: FormEvent) => {
    e.preventDefault()
    if (!task.trim() || spawning) return
    setSpawning(true)
    try {
      const res = await codeApi.spawnSubagent(run.id, {
        name: name.trim() || 'subagent',
        task: task.trim(),
        mode,
      })
      setTask('')
      setExpandedId(res.subagent.id)
      notify(`Sub-agent "${res.subagent.name}" started`, {
        description:
          mode === 'background'
            ? 'Running in background — keep chatting with the main agent anytime.'
            : 'Completed in foreground.',
      })
      onRefresh()
    } catch (err) {
      notify('Failed to start sub-agent', { description: String(err), type: 'error' })
    } finally {
      setSpawning(false)
    }
  }

  const handleMessage = async (e: FormEvent, sub: SubagentRecord) => {
    e.preventDefault()
    const text = (drafts[sub.id] || '').trim()
    if (!text || sendingId) return
    setSendingId(sub.id)
    try {
      await codeApi.sendSubagentMessage(run.id, sub.id, text, mode === 'background')
      setDrafts((prev) => ({ ...prev, [sub.id]: '' }))
      setExpandedId(sub.id)
      onRefresh()
    } catch (err) {
      notify('Failed to message sub-agent', { description: String(err), type: 'error' })
    } finally {
      setSendingId(null)
    }
  }

  const handleCancel = async (subId: string) => {
    try {
      await codeApi.cancelSubagent(run.id, subId)
      onRefresh()
    } catch (err) {
      notify('Failed to stop sub-agent', { description: String(err), type: 'error' })
    }
  }

  return (
    <section className="ac-subpanel" data-testid="subagents-panel" aria-label="Sub-agents">
      <div className="ac-subpanel-head">
        <div className="ac-subpanel-title">
          <span className={`ac-dot ${runningCount > 0 ? 'ac-dot-running' : 'ac-dot-completed'}`} aria-hidden="true" />
          <strong>
            {runningCount > 0
              ? `${runningCount} ${runningCount === 1 ? 'sub-agent' : 'sub-agents'} working`
              : `Sub-agents (${subagents.length})`}
          </strong>
          <span className="ac-subpanel-hint">
            {mode === 'background'
              ? 'Running in background — main agent stays free'
              : 'Foreground — main agent waits inline'}
          </span>
        </div>
        <div className="ac-subpanel-controls">
          <div className="ac-seg" role="group" aria-label="Sub-agent execution mode">
            <button
              type="button"
              className={`ac-seg-btn ${mode === 'background' ? 'is-active' : ''}`}
              disabled={modeBusy}
              aria-pressed={mode === 'background'}
              onClick={() => void handleModeChange('background')}
            >
              Background
            </button>
            <button
              type="button"
              className={`ac-seg-btn ${mode === 'foreground' ? 'is-active' : ''}`}
              disabled={modeBusy}
              aria-pressed={mode === 'foreground'}
              onClick={() => void handleModeChange('foreground')}
            >
              Foreground
            </button>
          </div>
          <button
            type="button"
            className="ac-icon-btn ac-icon-btn-sm"
            aria-label="Hide sub-agents panel"
            title="Hide sub-agents"
            onClick={onClose}
          >
            <IconClose size={13} />
          </button>
        </div>
      </div>

      <form className="ac-subspawn-form" onSubmit={(e) => void handleSpawn(e)}>
        <input
          type="text"
          className="ac-subspawn-name"
          aria-label="Sub-agent name"
          placeholder="Role (e.g. researcher)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="text"
          className="ac-subspawn-task"
          aria-label="Sub-agent task"
          placeholder={`Delegate a task to run in ${mode}…`}
          value={task}
          onChange={(e) => setTask(e.target.value)}
        />
        <button
          type="submit"
          className="ac-btn ac-btn-primary ac-btn-xs"
          disabled={spawning || !task.trim()}
        >
          <IconPlus size={12} />
          <span>{spawning ? 'Starting…' : 'Start'}</span>
        </button>
      </form>

      {subagents.length > 0 && (
        <ul className="ac-sublist">
          {subagents.map((sub) => {
            const isOpen = expandedId === sub.id || sub.status === 'running'
            return (
              <li key={sub.id} className="ac-subcard" data-testid={`subagent-card-${sub.id}`}>
                <div className="ac-subcard-row">
                  <button
                    type="button"
                    className="ac-subcard-toggle"
                    onClick={() => setExpandedId(isOpen ? null : sub.id)}
                  >
                    <span className={`ac-dot ac-dot-${sub.status === 'cancelled' ? 'interrupted' : sub.status}`} aria-hidden="true" />
                    <span className="ac-subcard-name">{sub.name}</span>
                    <span className="ac-sub-tag">{sub.mode}</span>
                    <span className="ac-subcard-task">{sub.task}</span>
                  </button>
                  <span className="ac-subcard-status">{sub.status}</span>
                  {sub.status === 'running' && (
                    <button
                      type="button"
                      className="ac-bar-btn is-danger"
                      aria-label={`Stop sub-agent ${sub.name}`}
                      onClick={() => void handleCancel(sub.id)}
                    >
                      <IconStop size={11} />
                      <span>Stop</span>
                    </button>
                  )}
                </div>

                {isOpen && (
                  <div className="ac-subcard-body">
                    {sub.error && (
                      <p className="ac-error" role="alert">
                        {sub.error}
                      </p>
                    )}
                    {sub.messages.length > 0 && (
                      <div className="ac-subcard-messages">
                        {sub.messages.map((m, idx) => (
                          <div key={idx} className={`ac-submsg ac-submsg-${m.role}`}>
                            <span className="ac-submsg-who">{m.role === 'user' ? m.sender || 'you' : sub.name}</span>
                            <div className="ac-submsg-text">
                              {m.role === 'assistant' ? <Markdown>{m.content}</Markdown> : m.content}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <form className="ac-submsg-form" onSubmit={(e) => void handleMessage(e, sub)}>
                      <input
                        type="text"
                        className="ac-submsg-input"
                        aria-label={`Message sub-agent ${sub.name}`}
                        placeholder={`Send a message directly to ${sub.name}…`}
                        value={drafts[sub.id] || ''}
                        onChange={(e) => setDrafts((prev) => ({ ...prev, [sub.id]: e.target.value }))}
                      />
                      <button
                        type="submit"
                        className="ac-send-circle ac-send-circle-sm"
                        aria-label={`Send to ${sub.name}`}
                        disabled={sendingId === sub.id || !(drafts[sub.id] || '').trim()}
                      >
                        <IconArrowUp size={13} />
                      </button>
                    </form>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
