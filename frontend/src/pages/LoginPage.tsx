import { App, Button, Card, Flex, Segmented, Spin, Typography } from 'antd'
import { GraduationCap, LogIn, Presentation } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Role, User } from '../api/types'
import { useAuth } from '../auth/context'
import './LoginPage.css'

/** Вход по профилю на стенде для защиты. */
export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { message } = App.useApp()
  const [users, setUsers] = useState<User[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [role, setRole] = useState<Role>(params.get('role') === 'teacher' ? 'teacher' : 'student')
  const [busy, setBusy] = useState<number | null>(null)

  useEffect(() => {
    api
      .get<User[]>('/api/auth/presentation-users')
      .then(setUsers)
      .catch((e: unknown) => setError(e instanceof ApiError ? e.message : 'Не удалось загрузить аккаунты'))
  }, [])

  const list = useMemo(() => (users ?? []).filter((u) => u.role === role), [users, role])

  const enter = async (user: User) => {
    setBusy(user.id)
    try {
      const me = await login(user.id)
      const next = params.get('next')
      navigate(
        next && next.startsWith('/') && !next.startsWith('//') ? next : me.role === 'teacher' ? '/teacher' : '/',
        { replace: true },
      )
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Не удалось войти')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="login">
      <Flex vertical align="center" gap={20} className="login__box">
        <Flex vertical align="center" gap={6}>
          <Typography.Title level={4} style={{ margin: 0 }}>
            Вход в «Отклик»
          </Typography.Title>
          <Typography.Text type="secondary" style={{ textAlign: 'center' }}>
            Выберите роль и профиль для работы с лекциями.
          </Typography.Text>
        </Flex>

        <Segmented<Role>
          block
          value={role}
          onChange={setRole}
          style={{ width: '100%' }}
          options={[
            {
              value: 'student',
              label: (
                <Flex gap={8} align="center" justify="center">
                  <GraduationCap size={16} /> Студент
                </Flex>
              ),
            },
            {
              value: 'teacher',
              label: (
                <Flex gap={8} align="center" justify="center">
                  <Presentation size={16} /> Преподаватель
                </Flex>
              ),
            },
          ]}
        />

        <Card className="login__list" styles={{ body: { padding: 8 } }}>
          {error && <Typography.Text type="danger">{error}</Typography.Text>}
          {!users && !error && (
            <Flex justify="center" style={{ padding: 24 }}>
              <Spin />
            </Flex>
          )}
          {list.map((user) => (
            <button
              key={user.id}
              type="button"
              className="login__user"
              onClick={() => enter(user)}
              disabled={busy !== null}
            >
              <Flex vertical style={{ minWidth: 0 }}>
                <Typography.Text>{user.full_name}</Typography.Text>
                {user.group_name && <Typography.Text type="secondary">{user.group_name}</Typography.Text>}
              </Flex>
              {busy === user.id ? <Spin size="small" /> : <LogIn size={16} color="rgba(255,255,255,0.45)" />}
            </button>
          ))}
        </Card>
        <Button type="link" href="/api/docs" target="_blank">
          Документация API
        </Button>
      </Flex>
    </div>
  )
}
