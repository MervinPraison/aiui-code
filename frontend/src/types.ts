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

export interface RunRecord {
  id: string
  workspace_id: string
  workspace_name: string
  workspace_path: string
  cwd: string
  engine: string
  model: string
  mode: 'safe' | 'plan' | 'auto'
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
