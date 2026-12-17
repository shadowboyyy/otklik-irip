import { Result, Spin } from 'antd'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { LecturePublic } from '../api/types'
import { AppShell } from '../components/AppShell'
import { pulseNav } from '../components/navs'

/** Адрес из QR сохраняется при входе и открывает то же обсуждение, что и журнал. */
export function JoinPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    api
      .post<LecturePublic>('/api/lectures/join', { code })
      .then(({ id }) => {
        if (active) navigate('/pulse/discussion/' + id, { replace: true })
      })
      .catch((e: unknown) => {
        if (active) setError(e instanceof ApiError ? e.message : 'Не удалось открыть занятие')
      })
    return () => {
      active = false
    }
  }, [code, navigate])

  if (!error) return <Spin fullscreen />
  return (
    <AppShell crumbs={[{ title: 'Отклик' }]} nav={pulseNav}>
      <Result status="warning" title={error} extra={<Link to="/pulse/journal">Вернуться в журнал</Link>} />
    </AppShell>
  )
}
