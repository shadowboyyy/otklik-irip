import { useEffect, useState } from 'react'
import { api, ApiError } from './client'
import type { LectureListItem } from './types'

/** Лекции текущего преподавателя. */
export function useTeacherLectures() {
  const [lectures, setLectures] = useState<LectureListItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    api
      .get<LectureListItem[]>('/api/teacher/lectures')
      .then(setLectures)
      .catch((e: unknown) => setError(e instanceof ApiError ? e.message : 'Не удалось загрузить лекции'))
  }, [])
  return { lectures, error }
}
