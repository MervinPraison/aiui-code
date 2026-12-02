import { fetchJson, openWebSocket } from '@aiui/sdk'
import type {
  CheckpointItem,
  DiffSummary,
  EngineInfo,
  LineComment,
  PendingApproval,
  QueuedMessageItem,
  RunEvent,
  RunRecord,
  SubagentRecord,
  WorkspaceRecord,
} from './types'

const BASE = '/api/plugins/code'

export const codeApi = {
  health: (signal?: AbortSignal) =>
    fetchJson<{
      status: string
      workspaces: number
      runs: number
      pending_approvals: number
      terminal_enabled: boolean
    }>(`${BASE}/health`, { signal }),

  engines: (signal?: AbortSignal) =>
    fetchJson<{ engines: EngineInfo[] }>(`${BASE}/engines`, { signal }),

  workspaces: (signal?: AbortSignal) =>
    fetchJson<{ workspaces: WorkspaceRecord[]; allow_web_add: boolean }>(`${BASE}/workspaces`, { signal }),

  addWorkspace: (path: string, name?: string) =>
    fetchJson<WorkspaceRecord>(`${BASE}/workspaces`, {
      method: 'POST',
      body: { path, name },
    }),

  removeWorkspace: (id: string) =>
    fetchJson<{ removed: boolean }>(`${BASE}/workspaces/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  workspaceFiles: (wsId: string, relDir = '.', signal?: AbortSignal) =>
    fetchJson<{ workspace_id: string; files: Array<{ name: string; path: string; is_dir: boolean; size: number }> }>(
      `${BASE}/workspaces/${encodeURIComponent(wsId)}/files?dir=${encodeURIComponent(relDir)}`,
      { signal },
    ),

  runs: (workspaceId?: string, signal?: AbortSignal, includeArchived = false) => {
    const params = new URLSearchParams()
    if (workspaceId) params.set('workspace_id', workspaceId)
    if (includeArchived) params.set('include_archived', '1')
    const qs = params.toString() ? `?${params.toString()}` : ''
    return fetchJson<{ runs: RunRecord[] }>(`${BASE}/runs${qs}`, { signal })
  },

  getToolResult: (runId: string, seq: number, signal?: AbortSignal) =>
    fetchJson<{ run_id: string; seq: number; output: string }>(
      `${BASE}/runs/${encodeURIComponent(runId)}/tool-results/${seq}`,
      { signal },
    ),

  searchRuns: (query: string, limit = 20, signal?: AbortSignal) =>
    fetchJson<{ query: string; runs: RunRecord[] }>(
      `${BASE}/search?q=${encodeURIComponent(query)}&limit=${limit}`,
      { signal },
    ),

  markRead: (runId: string, seq?: number) =>
    fetchJson<RunRecord>(`${BASE}/runs/${encodeURIComponent(runId)}/read`, {
      method: 'POST',
      body: seq === undefined ? {} : { seq },
    }),

  updateRun: (
    runId: string,
    patch: { is_pinned?: boolean; archived?: boolean; title?: string; auto_synthesize?: boolean },
  ) =>
    fetchJson<RunRecord>(`${BASE}/runs/${encodeURIComponent(runId)}`, {
      method: 'PATCH',
      body: patch,
    }),

  getRun: (runId: string, signal?: AbortSignal) =>
    fetchJson<{ run: RunRecord; events: RunEvent[]; subagents?: SubagentRecord[]; queued?: QueuedMessageItem[] }>(
      `${BASE}/runs/${encodeURIComponent(runId)}`,
      { signal },
    ),

  deleteRun: (runId: string) =>
    fetchJson<{ deleted: boolean; id: string }>(`${BASE}/runs/${encodeURIComponent(runId)}`, { method: 'DELETE' }),

  retryRun: (runId: string) =>
    fetchJson<RunRecord>(`${BASE}/runs/${encodeURIComponent(runId)}/retry`, { method: 'POST', body: {} }),

  createRun: (payload: {
    workspace_id: string
    prompt: string
    engine: string
    model?: string
    mode: 'safe' | 'plan' | 'auto'
    subagent_mode?: 'background' | 'foreground'
    worktree: boolean
    title?: string
  }) => fetchJson<RunRecord>(`${BASE}/runs`, { method: 'POST', body: payload }),

  listSubagents: (runId: string, signal?: AbortSignal) =>
    fetchJson<{
      run_id: string
      subagent_mode: 'background' | 'foreground'
      active_subagents: number
      total_subagents: number
      subagents: SubagentRecord[]
    }>(`${BASE}/runs/${encodeURIComponent(runId)}/subagents`, { signal }),

  spawnSubagent: (
    runId: string,
    payload: { task: string; name?: string; background?: boolean; mode?: 'background' | 'foreground' },
  ) =>
    fetchJson<{ subagent: SubagentRecord; active_subagents: number }>(
      `${BASE}/runs/${encodeURIComponent(runId)}/subagents`,
      { method: 'POST', body: payload },
    ),

  setSubagentMode: (runId: string, subagent_mode: 'background' | 'foreground') =>
    fetchJson<RunRecord>(`${BASE}/runs/${encodeURIComponent(runId)}/subagents/mode`, {
      method: 'POST',
      body: { subagent_mode },
    }),

  sendSubagentMessage: (runId: string, subId: string, text: string, background?: boolean) =>
    fetchJson<{ subagent: SubagentRecord }>(
      `${BASE}/runs/${encodeURIComponent(runId)}/subagents/${encodeURIComponent(subId)}/message`,
      {
        method: 'POST',
        body: background === undefined ? { text } : { text, background },
      },
    ),

  cancelSubagent: (runId: string, subId: string) =>
    fetchJson<{ subagent: SubagentRecord }>(
      `${BASE}/runs/${encodeURIComponent(runId)}/subagents/${encodeURIComponent(subId)}/cancel`,
      { method: 'POST', body: {} },
    ),

  sendMessage: (runId: string, text: string, lineComments: LineComment[] = [], mode?: 'safe' | 'plan' | 'auto') =>
    fetchJson<RunRecord>(`${BASE}/runs/${encodeURIComponent(runId)}/message`, {
      method: 'POST',
      body: mode ? { text, line_comments: lineComments, mode } : { text, line_comments: lineComments },
    }),

  steer: (runId: string, instruction: string) =>
    fetchJson<{ steered: boolean; injected_live?: boolean }>(`${BASE}/runs/${encodeURIComponent(runId)}/steer`, {
      method: 'POST',
      body: { instruction },
    }),

  listQueue: (runId: string, signal?: AbortSignal) =>
    fetchJson<{ run_id: string; busy_mode: 'steer' | 'queue'; queued_count: number; queued: QueuedMessageItem[] }>(
      `${BASE}/runs/${encodeURIComponent(runId)}/queue`,
      { signal },
    ),

  queueMessage: (runId: string, text: string) =>
    fetchJson<{ item: QueuedMessageItem; queued_count: number; queued: QueuedMessageItem[] }>(
      `${BASE}/runs/${encodeURIComponent(runId)}/queue`,
      { method: 'POST', body: { text } },
    ),

  removeQueuedMessage: (runId: string, itemId: string) =>
    fetchJson<{ removed: boolean; queued_count: number; queued: QueuedMessageItem[] }>(
      `${BASE}/runs/${encodeURIComponent(runId)}/queue/${encodeURIComponent(itemId)}`,
      { method: 'DELETE' },
    ),

  promoteQueuedMessage: (runId: string, itemId: string) =>
    fetchJson<{ steered: boolean; queued_count: number; queued: QueuedMessageItem[] }>(
      `${BASE}/runs/${encodeURIComponent(runId)}/queue/${encodeURIComponent(itemId)}/promote`,
      { method: 'POST', body: {} },
    ),

  setBusyMode: (runId: string, busy_mode: 'steer' | 'queue') =>
    fetchJson<RunRecord>(`${BASE}/runs/${encodeURIComponent(runId)}/busy-mode`, {
      method: 'POST',
      body: { busy_mode },
    }),

  interrupt: (runId: string) =>
    fetchJson<{ interrupted: boolean }>(`${BASE}/runs/${encodeURIComponent(runId)}/interrupt`, {
      method: 'POST',
    }),

  diff: (runId: string, signal?: AbortSignal) =>
    fetchJson<DiffSummary>(`${BASE}/runs/${encodeURIComponent(runId)}/diff`, { signal }),

  commit: (runId: string, message: string) =>
    fetchJson<{ committed: boolean; sha: string }>(`${BASE}/runs/${encodeURIComponent(runId)}/commit`, {
      method: 'POST',
      body: { message },
    }),

  mergeWorktree: (runId: string) =>
    fetchJson<{ merged: boolean; branch: string }>(
      `${BASE}/runs/${encodeURIComponent(runId)}/worktree/merge`,
      { method: 'POST', body: {} },
    ),

  discardWorktree: (runId: string) =>
    fetchJson<{ discarded: boolean }>(
      `${BASE}/runs/${encodeURIComponent(runId)}/worktree/discard`,
      { method: 'POST', body: {} },
    ),

  openshipReview: (runId: string) =>
    fetchJson<Record<string, unknown>>(`${BASE}/runs/${encodeURIComponent(runId)}/openship/review`, {
      method: 'POST',
      body: {},
    }),

  openshipDraftPr: (runId: string, title: string, body = '') =>
    fetchJson<Record<string, unknown>>(`${BASE}/runs/${encodeURIComponent(runId)}/openship/draft-pr`, {
      method: 'POST',
      body: { title, body },
    }),

  checkpoints: (runId: string, signal?: AbortSignal) =>
    fetchJson<{ checkpoints: CheckpointItem[] }>(`${BASE}/runs/${encodeURIComponent(runId)}/checkpoints`, { signal }),

  restoreCheckpoint: (runId: string, cpId: string) =>
    fetchJson<{ restored: boolean }>(
      `${BASE}/runs/${encodeURIComponent(runId)}/checkpoints/${encodeURIComponent(cpId)}/restore`,
      { method: 'POST', body: {} },
    ),

  approvals: (status?: string, signal?: AbortSignal) => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : ''
    return fetchJson<{ approvals: PendingApproval[] }>(`${BASE}/approvals${qs}`, { signal })
  },

  resolveApproval: (id: string, approved: boolean, scope: 'once' | 'always' = 'once', feedback = '') =>
    fetchJson<PendingApproval>(`${BASE}/approvals/${encodeURIComponent(id)}/resolve`, {
      method: 'POST',
      body: { approved, scope, feedback },
    }),

  openRunSocket: (runId: string, afterSeq = 0) =>
    openWebSocket(`${BASE}/ws/runs/${encodeURIComponent(runId)}?after_seq=${afterSeq}`),

  openGlobalSocket: () => openWebSocket(`${BASE}/ws/events`),

  openPtySocket: (workspaceId: string) =>
    openWebSocket(`${BASE}/ws/pty/${encodeURIComponent(workspaceId)}`),
}
