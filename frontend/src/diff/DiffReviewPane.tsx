import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { notify } from '@aiui/sdk'
import { codeApi } from '../api'
import type { DiffSummary, LineComment, RunRecord } from '../types'
import { parseUnifiedPatch, toSplitRows } from './parseDiff'

interface DiffReviewPaneProps {
  run: RunRecord
  diff: DiffSummary | null
  onRefresh: () => void
  onCommentsSent: () => void
}

export function DiffReviewPane({ run, diff, onRefresh, onCommentsSent }: DiffReviewPaneProps) {
  const [selectedPath, setSelectedPath] = useState('')
  const [mode, setMode] = useState<'unified' | 'split'>('unified')
  const [comments, setComments] = useState<LineComment[]>([])
  const [draftTarget, setDraftTarget] = useState<{ path: string; line: number; side: 'old' | 'new' } | null>(null)
  const [draftBody, setDraftBody] = useState('')
  const [extraNote, setExtraNote] = useState('')
  const [commitMsg, setCommitMsg] = useState('')
  const [openshipOutput, setOpenshipOutput] = useState<{ kind: string; data: Record<string, unknown> } | null>(null)
  const [busy, setBusy] = useState(false)

  const files = diff?.files ?? []
  useEffect(() => {
    if (files.length > 0 && !files.some((f) => f.path === selectedPath)) {
      setSelectedPath(files[0].path)
    }
  }, [files, selectedPath])

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0] ?? null
  const parsedLines = useMemo(() => parseUnifiedPatch(activeFile?.patch ?? ''), [activeFile?.patch])
  const splitRows = useMemo(() => toSplitRows(parsedLines), [parsedLines])

  const addDraftComment = () => {
    if (!draftTarget || !draftBody.trim()) return
    setComments((prev) => [
      ...prev,
      {
        id: `${draftTarget.path}:${draftTarget.side}:${draftTarget.line}:${Date.now()}`,
        path: draftTarget.path,
        line: draftTarget.line,
        side: draftTarget.side,
        body: draftBody.trim(),
      },
    ])
    setDraftBody('')
    setDraftTarget(null)
  }

  const sendReviewToAgent = async () => {
    if (comments.length === 0 && !extraNote.trim()) return
    setBusy(true)
    try {
      await codeApi.sendMessage(run.id, extraNote.trim(), comments)
      setComments([])
      setExtraNote('')
      notify('Review feedback sent', { description: `Sent to ${run.title}` })
      onCommentsSent()
    } catch (err) {
      notify('Failed to send feedback', { description: String(err), type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const onComposerKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      void sendReviewToAgent()
    }
  }

  const handleCommit = async () => {
    if (!commitMsg.trim()) return
    setBusy(true)
    try {
      const res = await codeApi.commit(run.id, commitMsg.trim())
      setCommitMsg('')
      notify('Committed changes', { description: `Commit ${res.sha}` })
      onRefresh()
    } catch (err) {
      notify('Commit failed', { description: String(err), type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const handleMerge = async () => {
    setBusy(true)
    try {
      const res = await codeApi.mergeWorktree(run.id)
      notify('Worktree merged', { description: `Merged ${res.branch}` })
      onRefresh()
    } catch (err) {
      notify('Merge failed', { description: String(err), type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const handleDiscard = async () => {
    if (!window.confirm(`Discard isolated worktree ${run.branch}?`)) return
    setBusy(true)
    try {
      await codeApi.discardWorktree(run.id)
      notify('Worktree discarded', { description: run.branch })
      onRefresh()
    } catch (err) {
      notify('Discard failed', { description: String(err), type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const handleOpenShipReview = async () => {
    setBusy(true)
    try {
      const res = await codeApi.openshipReview(run.id)
      setOpenshipOutput({ kind: 'Self-Review', data: res })
      notify('OpenShip Self-Review', {
        description: res.available ? `Branch ${String(res.branch || run.branch)} checked` : String(res.error || 'Unavailable'),
      })
    } catch (err) {
      notify('OpenShip Review failed', { description: String(err), type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const handleDraftPr = async () => {
    setBusy(true)
    try {
      const res = await codeApi.openshipDraftPr(run.id, run.title)
      setOpenshipOutput({ kind: 'Draft PR', data: res })
      notify('OpenShip Draft PR', {
        description: String(res.url || res.error || res.result || 'Draft PR requested'),
      })
    } catch (err) {
      notify('Draft PR failed', { description: String(err), type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ac-diff-pane" data-testid="diff-review-pane">
      <div className="ac-diff-toolbar">
        <div className="ac-diff-meta">
          <strong>Changed files ({files.length})</strong>
          {diff && (
            <span className="ac-stat">
              <span className="ac-add">+{diff.additions}</span>{' '}
              <span className="ac-del">-{diff.deletions}</span>
            </span>
          )}
        </div>
        <div className="ac-btn-row">
          <button
            type="button"
            className={`ac-btn ac-btn-xs ${mode === 'unified' ? 'ac-btn-active' : ''}`}
            onClick={() => setMode('unified')}
          >
            Unified
          </button>
          <button
            type="button"
            className={`ac-btn ac-btn-xs ${mode === 'split' ? 'ac-btn-active' : ''}`}
            onClick={() => setMode('split')}
          >
            Split
          </button>
          <button type="button" className="ac-btn ac-btn-xs" onClick={onRefresh}>
            Refresh
          </button>
        </div>
      </div>

      {files.length === 0 ? (
        <div className="ac-empty">No uncommitted changes in this workspace yet.</div>
      ) : (
        <div className={`ac-diff-layout ${mode === 'split' ? 'is-split-mode' : ''}`}>
          <ul className="ac-file-list" aria-label="Changed files">
            {files.map((f) => (
              <li key={f.path}>
                <button
                  type="button"
                  className={`ac-file-item ${activeFile?.path === f.path ? 'is-selected' : ''}`}
                  onClick={() => setSelectedPath(f.path)}
                >
                  <span className="ac-file-path">{f.path}</span>
                  <span className="ac-file-counts">
                    <span className="ac-add">+{f.additions}</span>{' '}
                    <span className="ac-del">-{f.deletions}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="ac-diff-code" role="region" aria-label={activeFile?.path || 'Diff'}>
            <div className="ac-diff-file-head">
              <code>{activeFile?.path}</code>
              <span className="ac-muted">Click any line to comment</span>
            </div>

            {mode === 'unified' ? (
              <div className="ac-code-table">
                {parsedLines.map((ln, idx) => {
                  const lineNo = ln.newLine ?? ln.oldLine
                  const side: 'old' | 'new' = ln.kind === 'del' ? 'old' : 'new'
                  const lineComments = comments.filter(
                    (c) => c.path === activeFile?.path && c.line === lineNo && c.side === side,
                  )
                  return (
                    <div key={idx}>
                      <div
                        className={`ac-code-line ac-line-${ln.kind}`}
                        onClick={() => {
                          if (ln.kind !== 'hunk' && activeFile && lineNo) {
                            setDraftTarget({ path: activeFile.path, line: lineNo, side })
                          }
                        }}
                      >
                        <span className="ac-ln">{ln.oldLine ?? ''}</span>
                        <span className="ac-ln">{ln.newLine ?? ''}</span>
                        <span className="ac-code-text">{ln.text}</span>
                      </div>
                      {lineComments.map((c) => (
                        <div key={c.id} className="ac-inline-comment">
                          <span>{c.body}</span>
                          <button
                            type="button"
                            className="ac-btn ac-btn-xs"
                            aria-label="Remove comment"
                            onClick={() => setComments((prev) => prev.filter((x) => x.id !== c.id))}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                      {draftTarget &&
                        activeFile &&
                        draftTarget.path === activeFile.path &&
                        draftTarget.line === lineNo &&
                        draftTarget.side === side && (
                          <div className="ac-comment-box">
                            <input
                              type="text"
                              className="ac-input"
                              placeholder={`Comment on ${activeFile.path}:${lineNo}...`}
                              value={draftBody}
                              autoFocus
                              onChange={(e) => setDraftBody(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                  addDraftComment()
                                } else if (e.key === 'Escape') {
                                  setDraftTarget(null)
                                }
                              }}
                            />
                            <button type="button" className="ac-btn ac-btn-primary ac-btn-xs" onClick={addDraftComment}>
                              Add comment
                            </button>
                            <button type="button" className="ac-btn ac-btn-xs" onClick={() => setDraftTarget(null)}>
                              Cancel
                            </button>
                          </div>
                        )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="ac-split-table">
                {splitRows.map((row, idx) => {
                  const leftLine = row.left?.oldLine ?? null
                  const rightLine = row.right?.newLine ?? null
                  const rowComments = comments.filter(
                    (c) =>
                      c.path === activeFile?.path &&
                      ((c.side === 'old' && leftLine !== null && c.line === leftLine) ||
                        (c.side === 'new' && rightLine !== null && c.line === rightLine)),
                  )
                  const showDraft =
                    Boolean(draftTarget && activeFile && draftTarget.path === activeFile.path) &&
                    ((draftTarget?.side === 'old' && leftLine !== null && draftTarget.line === leftLine) ||
                      (draftTarget?.side === 'new' && rightLine !== null && draftTarget.line === rightLine))

                  return (
                    <div key={idx}>
                      <div className="ac-split-row">
                        <div
                          className={`ac-split-cell ac-line-${row.left?.kind ?? 'empty'}`}
                          onClick={() => {
                            if (row.left && row.left.kind !== 'hunk' && activeFile && row.left.oldLine) {
                              setDraftTarget({ path: activeFile.path, line: row.left.oldLine, side: 'old' })
                            }
                          }}
                        >
                          <span className="ac-ln">{row.left?.oldLine ?? ''}</span>
                          <span className="ac-code-text">{row.left?.text ?? ''}</span>
                        </div>
                        <div
                          className={`ac-split-cell ac-line-${row.right?.kind ?? 'empty'}`}
                          onClick={() => {
                            if (row.right && row.right.kind !== 'hunk' && activeFile && row.right.newLine) {
                              setDraftTarget({ path: activeFile.path, line: row.right.newLine, side: 'new' })
                            }
                          }}
                        >
                          <span className="ac-ln">{row.right?.newLine ?? ''}</span>
                          <span className="ac-code-text">{row.right?.text ?? ''}</span>
                        </div>
                      </div>
                      {rowComments.map((c) => (
                        <div key={c.id} className="ac-inline-comment">
                          <span>
                            [{c.side}:{c.line}] {c.body}
                          </span>
                          <button
                            type="button"
                            className="ac-btn ac-btn-xs"
                            aria-label="Remove comment"
                            onClick={() => setComments((prev) => prev.filter((x) => x.id !== c.id))}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                      {showDraft && draftTarget && activeFile && (
                        <div className="ac-comment-box">
                          <input
                            type="text"
                            className="ac-input"
                            placeholder={`Comment on ${activeFile.path}:${draftTarget.line} (${draftTarget.side})...`}
                            value={draftBody}
                            autoFocus
                            onChange={(e) => setDraftBody(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                addDraftComment()
                              } else if (e.key === 'Escape') {
                                setDraftTarget(null)
                              }
                            }}
                          />
                          <button type="button" className="ac-btn ac-btn-primary ac-btn-xs" onClick={addDraftComment}>
                            Add comment
                          </button>
                          <button type="button" className="ac-btn ac-btn-xs" onClick={() => setDraftTarget(null)}>
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {openshipOutput && (
        <div className="ac-openship-result" data-testid="openship-result">
          <div className="ac-approval-head">
            <strong>OpenShip {openshipOutput.kind}</strong>
            <button type="button" className="ac-btn ac-btn-xs" onClick={() => setOpenshipOutput(null)}>
              Dismiss
            </button>
          </div>
          <pre className="ac-pre">{JSON.stringify(openshipOutput.data, null, 2)}</pre>
        </div>
      )}

      {(comments.length > 0 || files.length > 0 || run.is_worktree) && (
        <div className="ac-review-footer">
          {(comments.length > 0 || files.length > 0) && (
            <>
              <div className="ac-review-send">
                <textarea
                  className="ac-textarea"
                  rows={2}
                  placeholder={
                    comments.length > 0
                      ? `${comments.length} inline comment(s) queued — optional summary note (Cmd+Enter to send to agent)`
                      : 'Ask the agent to refine this diff (Cmd+Enter to send)'
                  }
                  value={extraNote}
                  onChange={(e) => setExtraNote(e.target.value)}
                  onKeyDown={onComposerKeyDown}
                />
                <button
                  type="button"
                  className="ac-btn ac-btn-primary"
                  disabled={busy || (comments.length === 0 && !extraNote.trim())}
                  onClick={() => void sendReviewToAgent()}
                >
                  Send Review ({comments.length})
                </button>
              </div>

              <div className="ac-commit-row">
                <input
                  type="text"
                  className="ac-input"
                  placeholder="Commit message..."
                  value={commitMsg}
                  onChange={(e) => setCommitMsg(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && commitMsg.trim() && !busy) {
                      e.preventDefault()
                      void handleCommit()
                    }
                  }}
                />
                <button
                  type="button"
                  className="ac-btn ac-btn-primary"
                  disabled={busy || !commitMsg.trim()}
                  onClick={() => void handleCommit()}
                >
                  Commit
                </button>
              </div>
            </>
          )}

          <div className="ac-git-actions">
            {run.is_worktree && (
              <>
                <button type="button" className="ac-btn" disabled={busy} onClick={() => void handleMerge()}>
                  Merge Worktree
                </button>
                <button type="button" className="ac-btn ac-btn-danger" disabled={busy} onClick={() => void handleDiscard()}>
                  Discard
                </button>
              </>
            )}
            <button type="button" className="ac-btn" disabled={busy} onClick={() => void handleOpenShipReview()}>
              Self-Review
            </button>
            <button type="button" className="ac-btn" disabled={busy} onClick={() => void handleDraftPr()}>
              Draft PR
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
