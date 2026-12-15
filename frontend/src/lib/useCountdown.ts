import { useCallback, useEffect, useState } from 'react'

/** Обратный отсчёт в секундах: нужен для лимитов «Непонятно» и вопросов. */
export function useCountdown(initial = 0): [number, (seconds: number) => void] {
  const [until, setUntil] = useState(() => Date.now() + initial * 1000)
  const [left, setLeft] = useState(initial)

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.ceil((until - Date.now()) / 1000)))
    tick()
    const id = window.setInterval(tick, 250)
    return () => window.clearInterval(id)
  }, [until])

  const start = useCallback((seconds: number) => setUntil(Date.now() + seconds * 1000), [])
  return [left, start]
}
