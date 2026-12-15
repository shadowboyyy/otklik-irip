import { useEffect, useRef, useState } from 'react'
import { tokenStore } from './client'

type Channel = 'teacher' | 'student' | 'screen'

export type SocketStatus = 'connecting' | 'online' | 'offline'

interface Options<T> {
  lectureId: number | null
  channel: Channel
  /** Код лекции: нужен только экрану проектора, который работает без входа. */
  code?: string
  onData: (data: T) => void
  /** Запасной путь, если WebSocket недоступен (прокси, WAF хостинга): опрос по HTTP. */
  poll?: () => Promise<T>
}

const PING_MS = 25_000
const POLL_MS = 4_000

/**
 * Живое подключение к лекции. Переподключается само с нарастающей задержкой,
 * токен отправляет первым сообщением, а не в адресе.
 */
export function useLectureSocket<T>({ lectureId, channel, code, onData, poll }: Options<T>): SocketStatus {
  const [status, setStatus] = useState<SocketStatus>('connecting')
  const handler = useRef(onData)
  const poller = useRef(poll)

  useEffect(() => {
    handler.current = onData
    poller.current = poll
  }, [onData, poll])

  // Пока живого соединения нет, данные всё равно обновляются раз в несколько секунд.
  useEffect(() => {
    if (lectureId === null || status === 'online') return
    const id = window.setInterval(() => {
      poller.current?.().then(
        (data) => handler.current(data),
        () => undefined,
      )
    }, POLL_MS)
    return () => window.clearInterval(id)
  }, [lectureId, status])

  useEffect(() => {
    if (lectureId === null) return
    let socket: WebSocket | null = null
    let ping: number | undefined
    let retry: number | undefined
    let attempt = 0
    let closed = false

    const connect = () => {
      setStatus('connecting')
      const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws'
      socket = new WebSocket(`${scheme}://${window.location.host}/ws/lectures/${lectureId}`)

      socket.onopen = () => {
        attempt = 0
        const hello = channel === 'screen' ? { channel, code } : { channel, token: tokenStore.get() }
        socket?.send(JSON.stringify(hello))
        ping = window.setInterval(() => socket?.send(JSON.stringify({ type: 'ping' })), PING_MS)
      }
      socket.onmessage = (event) => {
        const message = JSON.parse(String(event.data)) as { type: string; data?: T }
        if (message.type === channel && message.data) {
          setStatus('online')
          handler.current(message.data)
        }
      }
      socket.onclose = () => {
        window.clearInterval(ping)
        if (closed) return
        setStatus('offline')
        attempt += 1
        retry = window.setTimeout(connect, Math.min(15_000, 500 * 2 ** attempt))
      }
    }

    connect()
    return () => {
      closed = true
      window.clearInterval(ping)
      window.clearTimeout(retry)
      socket?.close()
    }
  }, [lectureId, channel, code])

  return status
}
