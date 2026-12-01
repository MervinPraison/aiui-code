import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stripAnsi } from './ansi.ts'

test('stripAnsi removes CSI, OSC, and carriage-return control sequences', () => {
  const raw = '\x1b]7;file://host/tmp\x07\x1b[?2004h\x1b[1muser@mac\x1b[0m % pwd\r\n/tmp/demo\r\n\x1b[?2004l'
  assert.equal(stripAnsi(raw), 'user@mac % pwd\n/tmp/demo\n')
})
