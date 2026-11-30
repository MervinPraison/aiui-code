export interface ParsedDiffLine {
  kind: 'hunk' | 'context' | 'add' | 'del'
  oldLine: number | null
  newLine: number | null
  text: string
}

export interface SplitDiffRow {
  left: ParsedDiffLine | null
  right: ParsedDiffLine | null
}

const HUNK_RE = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/

/** Parse a single-file unified diff patch into numbered diff lines. */
export function parseUnifiedPatch(patch: string): ParsedDiffLine[] {
  if (!patch) return []
  const out: ParsedDiffLine[] = []
  let oldNum = 0
  let newNum = 0
  let inHunk = false

  for (const raw of patch.split('\n')) {
    const m = HUNK_RE.exec(raw)
    if (m) {
      oldNum = Number(m[1])
      newNum = Number(m[2])
      inHunk = true
      out.push({ kind: 'hunk', oldLine: null, newLine: null, text: raw })
      continue
    }
    if (!inHunk) continue
    if (raw.startsWith('+')) {
      out.push({ kind: 'add', oldLine: null, newLine: newNum++, text: raw.slice(1) })
    } else if (raw.startsWith('-')) {
      out.push({ kind: 'del', oldLine: oldNum++, newLine: null, text: raw.slice(1) })
    } else if (raw.startsWith(' ')) {
      out.push({ kind: 'context', oldLine: oldNum++, newLine: newNum++, text: raw.slice(1) })
    }
  }
  return out
}

/** Pair deletions and additions into side-by-side split rows. */
export function toSplitRows(lines: readonly ParsedDiffLine[]): SplitDiffRow[] {
  const rows: SplitDiffRow[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.kind === 'hunk' || line.kind === 'context') {
      rows.push({ left: line, right: line })
      i++
      continue
    }
    const dels: ParsedDiffLine[] = []
    const adds: ParsedDiffLine[] = []
    while (i < lines.length && lines[i].kind === 'del') dels.push(lines[i++])
    while (i < lines.length && lines[i].kind === 'add') adds.push(lines[i++])
    const max = Math.max(dels.length, adds.length)
    for (let k = 0; k < max; k++) {
      rows.push({ left: dels[k] ?? null, right: adds[k] ?? null })
    }
  }
  return rows
}
