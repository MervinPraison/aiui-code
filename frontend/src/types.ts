export interface WorkspaceRecord {
  id: string
  name: string
  path: string
  is_git: boolean
  branch: string
  added_at: string
}

export interface EngineInfo {
  id: string
  label: string
  available: boolean
  kind: 'native' | 'cli'
}

export interface QueuedMessageItem {
  id: string
  text: string
  mode?: string | null
  sender: string
  created_at: string
}

export interface SubagentMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  sender: string
  timestamp: string
}

export interface SubagentRecord {
  id: string
  run_id: string
  name: string
  task: string
  mode: 'background' | 'foreground'
  background: boolean
  status: 'running' | 'completed' | 'failed' | 'cancelled'
  created_at: string
  updated_at: string
  completed_at: string
  output: string
  error: string
  message_count?: number
  messages: SubagentMessage[]
}

export interface RunRecord {
  id: string
  workspace_id: string
  workspace_name: string
  workspace_path: string
  cwd: string
  engine: string
  model: string
  mode: 'safe' | 'plan' | 'auto'
  subagent_mode?: 'background' | 'foreground'
  active_subagents?: number
  total_subagents?: number
  busy_mode?: 'steer' | 'queue'
  queued_count?: number
  is_pinned?: boolean
  archived?: boolean
  preview?: string
  last_event_seq?: number
  last_read_seq?: number
  unread?: boolean
  auto_synthesize?: boolean
  branch: string
  worktree_slug: string
  is_worktree: boolean
  title: string
  status: 'running' | 'completed' | 'failed' | 'interrupted'
  created_at: string
  updated_at: string
  additions: number
  deletions: number
  changed_files: number
  session_id: string
  error: string
}

export interface RunEvent {
  seq: number
  run_id: string
  type: string
  timestamp: string
  payload: Record<string, unknown>
}

export interface DiffFileSummary {
  path: string
  status: 'added' | 'modified' | 'deleted'
  additions: number
  deletions: number
  patch: string
}

export interface DiffSummary {
  is_git: boolean
  branch: string
  files: DiffFileSummary[]
  additions: number
  deletions: number
}

export interface LineComment {
  id: string
  path: string
  line: number
  side: 'old' | 'new'
  body: string
}

export interface PendingApproval {
  id: string
  run_id: string
  workspace_id: string
  tool_name: string
  arguments: Record<string, unknown>
  risk_level: string
  diff_preview: string
  created_at: string
  status: 'pending' | 'approved' | 'denied' | 'expired' | 'cancelled'
  decision: string
  feedback: string
}

export interface CheckpointItem {
  id: string
  message: string
  timestamp: string
}
