const OSC_RE = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g
const CSI_RE = /\x1b\[[0-?]*[ -/]*[@-~]/g
const ESC_RE = /\x1b[@-Z\\-_]/g

/** Strip ANSI escape sequences and normalize carriage returns from raw PTY output. */
export function stripAnsi(input: string): string {
  return input
    .replace(OSC_RE, '')
    .replace(CSI_RE, '')
    .replace(ESC_RE, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '')
    .replace(/\x07/g, '')
}
