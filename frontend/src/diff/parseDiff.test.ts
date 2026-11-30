import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseUnifiedPatch, toSplitRows } from './parseDiff.ts'

test('parseUnifiedPatch tracks old/new line numbers across hunks', () => {
  const patch = [
    'diff --git a/app.py b/app.py',
    '--- a/app.py',
    '+++ b/app.py',
    '@@ -10,3 +10,4 @@',
    ' def greet():',
    '-    return "old"',
    '+    return "new"',
    '+    # done',
    ' pass',
  ].join('\n')

  const lines = parseUnifiedPatch(patch)
  assert.equal(lines.length, 6)
  assert.equal(lines[0].kind, 'hunk')
  assert.deepEqual(lines[1], { kind: 'context', oldLine: 10, newLine: 10, text: 'def greet():' })
  assert.deepEqual(lines[2], { kind: 'del', oldLine: 11, newLine: null, text: '    return "old"' })
  assert.deepEqual(lines[3], { kind: 'add', oldLine: null, newLine: 11, text: '    return "new"' })
  assert.deepEqual(lines[4], { kind: 'add', oldLine: null, newLine: 12, text: '    # done' })
  assert.deepEqual(lines[5], { kind: 'context', oldLine: 12, newLine: 13, text: 'pass' })

  const split = toSplitRows(lines)
  assert.equal(split.length, 5)
  assert.equal(split[2].left?.kind, 'del')
  assert.equal(split[2].right?.kind, 'add')
  assert.equal(split[3].left, null)
  assert.equal(split[3].right?.newLine, 12)
})
