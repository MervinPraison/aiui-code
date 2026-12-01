import { useCallback, useEffect, useRef, useState } from 'react'
import sdk, {
  openWebSocket,
  type UseWebSocketOptions,
  type UseWebSocketResult,
  type WebSocketStatus,
} from '@aiui/sdk'

type SdkUseWebSocket = (
  path: string | null | undefined,
  options?: UseWebSocketOptions,
) => UseWebSocketResult

const nativeUseWebSocket: SdkUseWebSocket | null =
  sdk.SDK_FEATURES?.includes('ws-hook') && typeof sdk.useWebSocket === 'function'
    ? (sdk.useWebSocket as SdkUseWebSocket)
    : null

/**
 * Uses `@aiui/sdk`'s reconnecting `useWebSocket` hook when running on a shell
 * with `'ws-hook'`, with a safe `openWebSocket` fallback for older `aiui` wheels.
 */
export function usePluginSocket(
  path: string | null | undefined,
  options: UseWebSocketOptions = {},
): UseWebSocketResult {
  if (nativeUseWebSocket) {
    // Stable branch per runtime shell build — hook call order never changes.
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return nativeUseWebSocket(path, options)
  }

  // Fallback for older aiui shells without SDK feature 'ws-hook'.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [status, setStatus] = useState<WebSocketStatus>('closed')
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [nonce, setNonce] = useState(0)
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const wsRef = useRef<WebSocket | null>(null)
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const optsRef = useRef(options)
  optsRef.current = options

  const enabled = (options.enabled ?? true) && Boolean(path)

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    if (!enabled || !path) {
      setStatus('closed')
      return
    }
    let closed = false
    setStatus('connecting')
    void openWebSocket(path, optsRef.current.protocols)
      .then((ws) => {
        if (closed) {
          ws.close()
          return
        }
        wsRef.current = ws
        const markOpen = () => {
          if (closed) return
          setStatus('open')
          optsRef.current.onOpen?.(ws)
        }
        ws.addEventListener('open', markOpen)
        ws.addEventListener('message', (ev) => {
          if (closed) return
          optsRef.current.onMessage?.(ev)
          if (optsRef.current.onJson) {
            try {
              optsRef.current.onJson(JSON.parse(String(ev.data)))
            } catch {
              // Ignore non-JSON frames.
            }
          }
        })
        ws.addEventListener('close', (ev) => {
          if (wsRef.current === ws) wsRef.current = null
          if (!closed) {
            setStatus('closed')
            optsRef.current.onClose?.(ev)
          }
        })
        if (ws.readyState === 1) markOpen()
      })
      .catch(() => {
        if (!closed) setStatus('closed')
      })

    return () => {
      closed = true
      wsRef.current?.close()
      wsRef.current = null
    }
  }, [enabled, path, nonce])

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const send = useCallback((data: string | ArrayBufferLike | Blob | ArrayBufferView): boolean => {
    if (!wsRef.current || wsRef.current.readyState !== 1) return false
    wsRef.current.send(data)
    return true
  }, [])

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const sendJson = useCallback((payload: unknown): boolean => send(JSON.stringify(payload)), [send])

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const reconnect = useCallback(() => setNonce((n) => n + 1), [])

  return { status, connected: status === 'open', send, sendJson, reconnect }
}
