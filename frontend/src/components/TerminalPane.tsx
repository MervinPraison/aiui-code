import { useEffect, useRef, useState, type FormEvent } from 'react'
import { codeApi } from '../api'
import type { RunEvent } from '../types'
import { stripAnsi } from '../utils/ansi'

interface TerminalPaneProps {
  workspaceId: string
  terminalEnabled: boolean
  events: RunEvent[]
}

export function TerminalPane({ workspaceId, terminalEnabled, events }: TerminalPaneProps) {
  const [ptyLog, setPtyLog] = useState('')
  const [cmd, setCmd] = useState('')
  const [connected, setConnected] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)
  const outputRef = useRef<HTMLPreElement | null>(null)

  useEffect(() => {
    setPtyLog('')
    setConnected(false)
    if (!terminalEnabled || !workspaceId) return
    let closed = false
    void codeApi
      .openPtySocket(workspaceId)
      .then((ws) => {
        if (closed) {
          ws.close()
          return
        }
        wsRef.current = ws
        setConnected(true)
        ws.addEventListener('message', (ev) => {
          const clean = stripAnsi(String(ev.data))
          if (!clean) return
          setPtyLog((prev) => (prev + clean).slice(-20_000))
        })
        ws.addEventListener('close', () => setConnected(false))
      })
      .catch(() => setConnected(false))

    return () => {
      closed = true
      wsRef.current?.close()
      wsRef.current = null
    }
  }, [terminalEnabled, workspaceId])

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [ptyLog])

  const sendLine = (e: FormEvent) => {
    e.preventDefault()
    if (!wsRef.current || !connected) return
    wsRef.current.send(JSON.stringify({ type: 'input', data: `${cmd}\n` }))
    setCmd('')
  }

  const sendCtrlC = () => {
    if (!wsRef.current || !connected) return
    wsRef.current.send(JSON.stringify({ type: 'input', data: '\x03' }))
  }

  const commandEvents = events.filter((ev) => ev.type === 'tool.call' || ev.type === 'tool.result')

  return (
    <div className="ac-terminal" data-testid="terminal-pane">
      <div className="ac-diff-toolbar">
        <strong>{terminalEnabled ? 'Interactive Workspace Terminal' : 'Command Output Log'}</strong>
        <div className="ac-btn-row">
          {terminalEnabled && (
            <>
              <button
                type="button"
                className="ac-btn ac-btn-xs"
                disabled={!connected}
                title="Send interrupt (Ctrl+C)"
                onClick={sendCtrlC}
              >
                Ctrl+C
              </button>
              <button
                type="button"
                className="ac-btn ac-btn-xs"
                onClick={() => setPtyLog('')}
              >
                Clear
              </button>
            </>
          )}
          <span className="ac-chip">{terminalEnabled ? (connected ? 'Connected' : 'Disconnected') : 'Read-only log'}</span>
        </div>
      </div>

      {terminalEnabled ? (
        <>
          <pre ref={outputRef} className="ac-term-output">
            {ptyLog || 'Shell ready. Type a command below.'}
          </pre>
          <form className="ac-composer" onSubmit={sendLine}>
            <input
              type="text"
              className="ac-input"
              placeholder="Run command in workspace…"
              value={cmd}
              onChange={(e) => setCmd(e.target.value)}
            />
            <button type="submit" className="ac-btn ac-btn-primary" disabled={!connected}>
              Run
            </button>
          </form>
        </>
      ) : (
        <div className="ac-term-events">
          {commandEvents.length === 0 ? (
            <div className="ac-empty">
              No tool/command output yet. Start server with <code>--enable-terminal</code> for an interactive shell.
            </div>
          ) : (
            commandEvents.map((ev) => (
              <pre key={ev.seq} className="ac-pre">
                [{ev.type}] {JSON.stringify(ev.payload, null, 2)}
              </pre>
            ))
          )}
        </div>
      )}
    </div>
  )
}
