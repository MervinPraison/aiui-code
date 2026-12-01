import { useMemo } from 'react'
import type { CheckpointItem, DiffSummary, RunEvent, RunRecord, SubagentRecord } from '../types'
import { IconClose, IconCode, IconFileDiff, IconGitBranch, IconInbox, IconTerminal } from './Icons'

interface RunOverviewCardProps {
  run: RunRecord
  events: RunEvent[]
  diff: DiffSummary | null
  checkpoints: CheckpointItem[]
  subagents?: SubagentRecord[]
  pendingApprovals: number
  terminalEnabled: boolean
  onOpenDiff: () => void
  onOpenTerminal: () => void
  onOpenInbox: () => void
  onOpenSubagents?: () => void
  onDismiss: () => void
}

export function RunOverviewCard({
  run,
  events,
  diff,
  checkpoints,
  subagents = [],
  pendingApprovals,
  terminalEnabled,
  onOpenDiff,
  onOpenTerminal,
  onOpenInbox,
  onOpenSubagents,
  onDismiss,
}: RunOverviewCardProps) {
  const turns = useMemo(() => {
    return events
      .filter((ev) => ev.type === 'message.user')
      .map((ev) => ({
        seq: ev.seq,
        text: String(ev.payload.text || '').trim().replace(/\s+/g, ' '),
      }))
      .filter((t) => t.text.length > 0)
  }, [events])

  const branchLabel = (run.branch || 'main').replace(/^praisonai\//, '')
  const changedFiles = diff?.files ?? []
  const additions = diff?.additions ?? run.additions ?? 0
  const deletions = diff?.deletions ?? run.deletions ?? 0
  const fileCount = diff ? changedFiles.length : run.changed_files

  const jumpToTurn = (seq: number) => {
    const el = document.getElementById(`turn-${seq}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <aside className="ac-overview-card" data-testid="run-overview-card" aria-label="Task outline and overview">
      <div className="ac-overview-head">
        <span className="ac-overview-heading">Changes</span>
        <button
          type="button"
          className="ac-overview-close"
          aria-label="Hide outline card"
          title="Hide outline"
          onClick={onDismiss}
        >
          <IconClose size={12} />
        </button>
      </div>

      <button type="button" className="ac-overview-change-row" onClick={onOpenDiff} title="Open full diff review">
        <IconGitBranch size={13} className="ac-overview-ico" />
        <span className="ac-overview-branch">
          {run.workspace_name} · {branchLabel}
        </span>
        {additions > 0 || deletions > 0 ? (
          <span className="ac-meta-diff">
            <span className="ac-add">+{additions}</span>
            <span className="ac-del">-{deletions}</span>
          </span>
        ) : (
          <span className="ac-overview-muted">{fileCount > 0 ? `${fileCount}f` : 'Clean'}</span>
        )}
      </button>

      {changedFiles.length > 0 && (
        <div className="ac-overview-files">
          {changedFiles.slice(0, 4).map((f) => (
            <button key={f.path} type="button" className="ac-overview-file" onClick={onOpenDiff} title={f.path}>
              <span className="ac-overview-file-name">{f.path.split('/').pop() || f.path}</span>
              <span className="ac-meta-diff">
                {f.additions > 0 && <span className="ac-add">+{f.additions}</span>}
                {f.deletions > 0 && <span className="ac-del">-{f.deletions}</span>}
              </span>
            </button>
          ))}
          {changedFiles.length > 4 && (
            <button type="button" className="ac-overview-more" onClick={onOpenDiff}>
              View all {changedFiles.length} files
            </button>
          )}
        </div>
      )}

      <div className="ac-overview-divider" />

      <div className="ac-overview-section">
        <span className="ac-overview-heading">Outline</span>
        <button type="button" className="ac-overview-action" onClick={onOpenDiff}>
          <IconFileDiff size={13} className="ac-overview-ico" />
          <span>Review changes</span>
          {fileCount > 0 && <span className="ac-overview-count">{fileCount}</span>}
        </button>
        {onOpenSubagents && (
          <button
            type="button"
            className={`ac-overview-action ${subagents.some((s) => s.status === 'running') ? 'is-attention' : ''}`}
            onClick={onOpenSubagents}
          >
            <IconCode size={13} className="ac-overview-ico" />
            <span>
              {(() => {
                const n = subagents.filter((s) => s.status === 'running').length
                return n > 0 ? `${n} ${n === 1 ? 'agent' : 'agents'} working` : 'Background Tasks'
              })()}
            </span>
            {subagents.length > 0 && <span className="ac-overview-count">{subagents.length}</span>}
          </button>
        )}
        {terminalEnabled && (
          <button type="button" className="ac-overview-action" onClick={onOpenTerminal}>
            <IconTerminal size={13} className="ac-overview-ico" />
            <span>Terminal</span>
          </button>
        )}
        {pendingApprovals > 0 && (
          <button type="button" className="ac-overview-action is-attention" onClick={onOpenInbox}>
            <IconInbox size={13} className="ac-overview-ico" />
            <span>Inbox</span>
            <span className="ac-overview-count">{pendingApprovals}</span>
          </button>
        )}
      </div>

      {turns.length > 0 && (
        <>
          <div className="ac-overview-divider" />
          <div className="ac-overview-section">
            <span className="ac-overview-heading">Turns ({turns.length})</span>
            <div className="ac-overview-turns">
              {turns.slice(-6).map((t) => (
                <button
                  key={t.seq}
                  type="button"
                  className="ac-overview-turn"
                  title={t.text}
                  onClick={() => jumpToTurn(t.seq)}
                >
                  <span className="ac-overview-bullet" aria-hidden="true" />
                  <span className="ac-overview-turn-text">{t.text}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="ac-overview-foot">
        <span>{run.engine}</span>
        <span>·</span>
        <span>{run.status}</span>
        {checkpoints.length > 0 && (
          <>
            <span>·</span>
            <span>{checkpoints.length} cp</span>
          </>
        )}
      </div>
    </aside>
  )
}
