import { useState } from 'react'
import { notify } from '@aiui/sdk'
import { codeApi } from '../api'
import type { PendingApproval, RunRecord } from '../types'

interface InboxDrawerProps {
  approvals: PendingApproval[]
  runs: RunRecord[]
  onRefresh: () => void
  onSelectRun: (runId: string) => void
}

export function InboxDrawer({ approvals, runs, onRefresh, onSelectRun }: InboxDrawerProps) {
  const [feedbackById, setFeedbackById] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState('')

  const pendingApprovals = approvals.filter((a) => a.status === 'pending')
  const readyPlans = runs.filter((r) => r.mode === 'plan' && r.status === 'completed')
  const failedRuns = runs.filter((r) => r.status === 'failed')
  const totalNeedsAttention = pendingApprovals.length + readyPlans.length + failedRuns.length

  const act = async (id: string, approved: boolean, scope: 'once' | 'always' = 'once') => {
    setBusyId(id)
    try {
      await codeApi.resolveApproval(id, approved, scope, feedbackById[id] || '')
      notify(approved ? 'Action approved' : 'Action denied', {
        description: scope === 'always' ? 'Saved narrow allow rule outside repo' : undefined,
      })
      onRefresh()
    } catch (err) {
      notify('Approval update failed', { description: String(err), type: 'error' })
    } finally {
      setBusyId('')
    }
  }

  const approvePlan = async (runId: string) => {
    setBusyId(runId)
    try {
      await codeApi.sendMessage(runId, 'Plan approved — implement the approved plan now.', [], 'safe')
      notify('Plan approved', { description: 'Switched run to safe execution mode' })
      onRefresh()
      onSelectRun(runId)
    } catch (err) {
      notify('Failed to start plan execution', { description: String(err), type: 'error' })
    } finally {
      setBusyId('')
    }
  }

  return (
    <div className="ac-inbox" data-testid="agent-inbox">
      <div className="ac-diff-toolbar">
        <strong>Agent Inbox ({totalNeedsAttention} active)</strong>
        <button type="button" className="ac-btn ac-btn-xs" onClick={onRefresh}>
          Refresh
        </button>
      </div>
      {approvals.length === 0 && readyPlans.length === 0 && failedRuns.length === 0 ? (
        <div className="ac-empty">All caught up — no pending approvals, plans, or roadblocks.</div>
      ) : (
        <ul className="ac-approval-list">
          {readyPlans.map((planRun) => (
            <li key={`plan-${planRun.id}`} className="ac-approval-card is-pending">
              <div className="ac-approval-head">
                <strong>Plan ready: {planRun.title}</strong>
                <span className="ac-chip">plan</span>
                <button type="button" className="ac-btn ac-btn-xs" onClick={() => onSelectRun(planRun.id)}>
                  Review plan
                </button>
                <button
                  type="button"
                  className="ac-btn ac-btn-primary ac-btn-xs"
                  disabled={busyId === planRun.id}
                  onClick={() => void approvePlan(planRun.id)}
                >
                  Approve Plan &amp; Execute
                </button>
              </div>
            </li>
          ))}

          {failedRuns.map((fr) => (
            <li key={`failed-${fr.id}`} className="ac-approval-card is-failed">
              <div className="ac-approval-head">
                <strong>Run failed: {fr.title}</strong>
                <span className="ac-chip">{fr.engine}</span>
                <button type="button" className="ac-btn ac-btn-xs" onClick={() => onSelectRun(fr.id)}>
                  Inspect run
                </button>
              </div>
              {fr.error && <p className="ac-error">{fr.error}</p>}
            </li>
          ))}

          {approvals.map((apr) => (
            <li key={apr.id} className={`ac-approval-card is-${apr.status}`}>
              <div className="ac-approval-head">
                <strong>{apr.tool_name}</strong>
                <span className="ac-chip">{apr.risk_level}</span>
                <span className="ac-chip">{apr.status}</span>
                <button type="button" className="ac-btn ac-btn-xs" onClick={() => onSelectRun(apr.run_id)}>
                  Open run
                </button>
              </div>
              <pre className="ac-pre">{JSON.stringify(apr.arguments, null, 2)}</pre>
              {apr.diff_preview && <pre className="ac-pre">{apr.diff_preview}</pre>}
              {apr.status === 'pending' && (
                <div className="ac-approval-actions">
                  <input
                    type="text"
                    className="ac-input"
                    placeholder="Optional steering note on deny…"
                    value={feedbackById[apr.id] || ''}
                    onChange={(e) => setFeedbackById((prev) => ({ ...prev, [apr.id]: e.target.value }))}
                  />
                  <div className="ac-btn-row">
                    <button
                      type="button"
                      className="ac-btn ac-btn-primary ac-btn-xs"
                      disabled={busyId === apr.id}
                      onClick={() => void act(apr.id, true, 'once')}
                    >
                      Approve Once
                    </button>
                    {apr.risk_level !== 'critical' && (
                      <button
                        type="button"
                        className="ac-btn ac-btn-xs"
                        disabled={busyId === apr.id}
                        onClick={() => void act(apr.id, true, 'always')}
                      >
                        Allow Always
                      </button>
                    )}
                    <button
                      type="button"
                      className="ac-btn ac-btn-danger ac-btn-xs"
                      disabled={busyId === apr.id}
                      onClick={() => void act(apr.id, false, 'once')}
                    >
                      Deny
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
