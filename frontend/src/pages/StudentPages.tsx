import { Alert, App, Button, Card, Flex, Input, Result, Spin, Typography } from 'antd'
import { BookMarked, ScanQrCode, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { LecturePublic } from '../api/types'
import { useAuth } from '../auth/context'
import { AppShell, PageTitle, SectionDivider } from '../components/AppShell'
import { LectureInfo } from '../components/LectureInfo'
import { lastLectureStore, studentNav } from '../components/navs'
import { ServiceTile, TileGrid } from '../components/ServiceTile'

/** Главная студента: плитки сервисов. */
export function StudentHome() {
  const last = lastLectureStore.get()
  return (
    <AppShell crumbs={[{ title: 'Сервисы' }]} nav={studentNav}>
      <MyLectures />
      <PageTitle>Сервисы</PageTitle>
      <TileGrid>
        <ServiceTile title="Подключиться к лекции" icon={ScanQrCode} color="purple" to="/join" />
        {last && <ServiceTile title="Моя лекция" icon={BookMarked} color="orange" to={`/student/lectures/${last}`} />}
      </TileGrid>
      <SectionDivider>Как это работает</SectionDivider>
      <HowItWorks />
    </AppShell>
  )
}

/** «Моя лекция» в нижней панели: последняя лекция или подсказка подключиться. */
export function StudentCurrent() {
  const last = lastLectureStore.get()
  if (last) return <Navigate to={`/student/lectures/${last}`} replace />
  return <Navigate to="/join" replace />
}

/** Ввод кода лекции вручную (если QR не сканируется). */
export function EnterCodePage() {
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const valid = /^[A-Z0-9]{6}$/.test(code)
  return (
    <AppShell crumbs={[{ title: 'Сервисы', to: '/' }, { title: 'Подключиться' }]} nav={studentNav}>
      <MyLectures />
      <PageTitle>Подключиться по коду</PageTitle>
      <Card>
        <Flex vertical gap={16}>
          <Typography.Text type="secondary">
            Наведите камеру телефона на QR-код на экране в аудитории. Если не получается — введите код из 6 символов под
            QR-кодом.
          </Typography.Text>
          <Input
            size="large"
            value={code}
            maxLength={6}
            placeholder="Например, K7M2QX"
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            onPressEnter={() => valid && navigate(`/l/${code}`)}
            style={{ fontSize: 22, letterSpacing: 6, textAlign: 'center', height: 56 }}
            aria-label="Код лекции"
          />
          <Button type="primary" block disabled={!valid} onClick={() => navigate(`/l/${code}`)}>
            Подключиться
          </Button>
        </Flex>
      </Card>
    </AppShell>
  )
}

/** Адрес из QR-кода: /l/КОД. Показывает лекцию и ведёт студента на её страницу. */
export function JoinPage() {
  const { code = '' } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [lecture, setLecture] = useState<LecturePublic | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<LecturePublic>(`/api/lectures/by-code/${encodeURIComponent(code)}`)
      .then(setLecture)
      .catch((e: unknown) => setError(e instanceof ApiError ? e.message : 'Не удалось открыть лекцию'))
  }, [code])

  useEffect(() => {
    if (!lecture || user?.role !== 'student') return
    // Подключение по коду: без него сервер не пустит в лекцию, даже зная её номер.
    api
      .post<LecturePublic>('/api/lectures/join', { code: lecture.code })
      .then(() => {
        lastLectureStore.set(lecture.id)
        navigate(`/student/lectures/${lecture.id}`, { replace: true })
      })
      .catch((e: unknown) => setError(e instanceof ApiError ? e.message : 'Не удалось подключиться'))
  }, [lecture, user, navigate])

  if (error) {
    return (
      <AppShell crumbs={[{ title: 'Подключение' }]}>
        <Result status="warning" title={error} extra={<Link to="/join">Ввести код ещё раз</Link>} />
      </AppShell>
    )
  }
  if (!lecture || user?.role === 'student') {
    return (
      <Flex justify="center" style={{ padding: 64 }}>
        <Spin size="large" />
      </Flex>
    )
  }
  const next = encodeURIComponent(`/l/${lecture.code}`)
  return (
    <AppShell crumbs={[{ title: 'Подключение к лекции' }]}>
      <LectureInfo lecture={lecture} />
      {user?.role === 'teacher' ? (
        <Alert
          type="info"
          showIcon
          title="Вы вошли как преподаватель. Чтобы проверить экран студента, войдите студентом."
        />
      ) : null}
      <Button type="primary" block size="large" onClick={() => navigate(`/login?role=student&next=${next}`)}>
        Войти и подключиться
      </Button>
    </AppShell>
  )
}

function HowItWorks() {
  return (
    <Card>
      <Flex vertical gap={10}>
        <Typography.Text>1. Отсканируйте QR-код на экране в аудитории или введите код лекции.</Typography.Text>
        <Typography.Text>2. Нажмите «Мне непонятно», если потеряли нить. Это анонимно.</Typography.Text>
        <Typography.Text>
          3. Задайте вопрос или поддержите чужой. Самые популярные преподаватель увидит первыми.
        </Typography.Text>
        <Flex gap={8} align="flex-start">
          <ShieldCheck size={16} color="#49aa19" style={{ flexShrink: 0, marginTop: 3 }} />
          <Typography.Text type="secondary">
            Имя автора вопроса скрыто. Его увидит только преподаватель и только если вопрос помечен как оскорбление.
          </Typography.Text>
        </Flex>
      </Flex>
    </Card>
  )
}

/** Справка для студента. */
export function HelpPage() {
  return (
    <AppShell crumbs={[{ title: 'Как это работает' }]} nav={studentNav}>
      <PageTitle>Как это работает</PageTitle>
      <HowItWorks />
    </AppShell>
  )
}

/** Идущие сейчас лекции группы студента: вход без QR, как занятия в «Пульсе». */
function MyLectures() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const [lectures, setLectures] = useState<LecturePublic[]>([])

  useEffect(() => {
    api.get<LecturePublic[]>('/api/lectures/mine').then(setLectures, () => setLectures([]))
  }, [])

  if (lectures.length === 0) return null

  const enter = async (lecture: LecturePublic) => {
    try {
      await api.post(`/api/lectures/${lecture.id}/join`)
      lastLectureStore.set(lecture.id)
      navigate(`/student/lectures/${lecture.id}`)
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Не удалось войти в лекцию')
    }
  }

  return (
    <>
      <PageTitle>Сейчас идёт</PageTitle>
      {lectures.map((lecture) => (
        <LectureInfo
          key={lecture.id}
          lecture={lecture}
          extra={
            <Button type="primary" block onClick={() => enter(lecture)}>
              Войти в лекцию
            </Button>
          }
        />
      ))}
    </>
  )
}
