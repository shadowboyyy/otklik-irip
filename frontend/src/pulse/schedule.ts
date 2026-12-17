import { useEffect, useState } from 'react'
import { api, ApiError } from '../api/client'
export interface Subject {
  title: string
  teacher: string
  owner: boolean
}
export interface Discussion {
  slot: string
  lecture_id: number
  status: 'live' | 'finished'
  total: number
  answered: number
  mine: number
  mine_answered: number
}
export interface Journal {
  today: string
  subjects: Subject[]
  groups: string[]
  discussions: Discussion[]
}
export const rooms = ['А-12', 'А-12', 'А-411', 'Б-204', 'А-314']
export const times = ['09:00 - 10:30', '10:40 - 12:10', '12:40 - 14:10', '14:20 - 15:50', '16:00 - 17:30']

export function useJournal(userId?: number) {
  const [j, setJournal] = useState<Journal>()
  const [error, setError] = useState('')
  useEffect(() => {
    if (!userId) return
    let active = true
    let timer: number | undefined
    async function load() {
      try {
        if (!document.hidden || timer === undefined) {
          const data = await api.get<Journal>('/api/pulse/journal')
          if (!active) return
          setJournal(data)
          setError('')
        }
      } catch (e) {
        if (!active) return
        setError('Журнал недоступен. Проверьте подключение и режим вымышленных профилей.')
        if (e instanceof ApiError && [401, 403, 404].includes(e.status)) return
      }
      if (active) timer = window.setTimeout(load, 5000)
    }
    void load()
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [userId])
  return { j, error }
}
