import {
  Alert,
  App,
  Badge,
  Button,
  Card,
  Empty,
  Flex,
  Input,
  Modal,
  Popconfirm,
  Progress,
  Result,
  Spin,
  Switch,
  Tag,
  Typography,
} from 'antd'
import { Check, Copy, Flag, MonitorPlay, PictureInPicture2, RefreshCw, ThumbsUp, Users } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { AbuseOut, Question, TeacherSnapshot } from '../api/types'
import { useLectureSocket } from '../api/useLectureSocket'
import { AppShell } from '../components/AppShell'
import { ConfusionChart } from '../components/ConfusionChart'
import { FloatingScreen } from '../components/FloatingScreen'
import { teacherNav } from '../components/navs'
import { countLabel, formatTime } from '../lib/format'
import { joinUrl } from '../lib/urls'
import { floatingSupported, useFloatingWindow } from '../lib/useFloatingWindow'
import './TeacherLecturePage.css'

/** Как часто сам по себе меняется порядок топа, чтобы кнопка не «уезжала» из-под пальца. */
const TOP_REFRESH_MS = 15_000

export function TeacherLecturePage() {
  const lectureId = Number(useParams().id)
  const navigate = useNavigate()
  const { message } = App.useApp()
  const [snap, setSnap] = useState<TeacherSnapshot | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [top, setTop] = useState<Question[]>([])
  const [topAt, setTopAt] = useState<Date | null>(null)
  const latestTop = useRef<Question[]>([])
  const lastTopApply = useRef(0)
  const [topic, setTopic] = useState('')
  const [revealed, setRevealed] = useState<AbuseOut | null>(null)
  const [busy, setBusy] = useState<number | null>(null)
  const floating = useFloatingWindow()

  const applyTop = useCallback((list: Question[]) => {
    setTop(list)
    setTopAt(new Date())
    lastTopApply.current = Date.now()
  }, [])

  const onData = useCallback((data: TeacherSnapshot) => {
    setSnap(data)
    latestTop.current = data.top
    // Голоса в уже показанных вопросах обновляем сразу, а порядок — не чаще раза в 15 с.
    const sameIds = (prev: Question[]) =>
      prev.length === data.top.length && prev.every((q, i) => q.id === data.top[i].id)
    setTop((prev) => {
      if (sameIds(prev)) return data.top
      if (prev.length < 3 && data.top.length > prev.length && prev.every((q) => data.top.some((t) => t.id === q.id))) {
        lastTopApply.current = Date.now()
        setTopAt(new Date())
        return data.top
      }
      return prev.map((q) => data.top.find((t) => t.id === q.id) ?? q)
    })
  }, [])

  useEffect(() => {
    api
      .get<TeacherSnapshot>(`/api/teacher/lectures/${lectureId}`)
      .then((data) => {
        setSnap(data)
        latestTop.current = data.top
        applyTop(data.top)
      })
      .catch((e: unknown) => setError(e instanceof ApiError ? e.message : 'Не удалось открыть лекцию'))
  }, [lectureId, applyTop])

  useEffect(() => {
    const id = window.setInterval(() => {
      if (Date.now() - lastTopApply.current >= TOP_REFRESH_MS) applyTop(latestTop.current)
    }, 1000)
    return () => window.clearInterval(id)
  }, [applyTop])

  const pollTeacher = useCallback(() => api.get<TeacherSnapshot>(`/api/teacher/lectures/${lectureId}`), [lectureId])
  const socket = useLectureSocket<TeacherSnapshot>({
    lectureId: snap ? lectureId : null,
    channel: 'teacher',
    onData,
    poll: pollTeacher,
  })

  if (error) {
    return (
      <AppShell crumbs={[{ title: 'Мои лекции', to: '/teacher' }, { title: 'Лекция' }]} nav={teacherNav}>
        <Result status="warning" title={error} extra={<Link to="/teacher">К списку лекций</Link>} />
      </AppShell>
    )
  }
  if (!snap) {
    return (
      <Flex justify="center" style={{ padding: 64 }}>
        <Spin size="large" />
      </Flex>
    )
  }

  const { lecture, confusion } = snap
  const live = lecture.status === 'live'
  const level = confusion.percent >= 30 ? 'high' : confusion.percent >= 15 ? 'mid' : 'low'
  const levelColor = { high: '#dc4446', mid: '#d89614', low: '#49aa19' }[level]

  const removeFromTop = (id: number) => {
    const rest = latestTop.current.filter((q) => q.id !== id)
    latestTop.current = rest
    applyTop(rest)
  }

  const answered = async (id: number) => {
    setBusy(id)
    try {
      await api.post(`/api/teacher/questions/${id}/answered`)
      removeFromTop(id)
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Не получилось')
    } finally {
      setBusy(null)
    }
  }

  const abuse = async (id: number) => {
    setBusy(id)
    try {
      const result = await api.post<AbuseOut>(`/api/teacher/questions/${id}/abuse`)
      removeFromTop(id)
      setRevealed(result)
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Не получилось')
    } finally {
      setBusy(null)
    }
  }

  const toggle = async (field: 'questions_enabled' | 'show_top_on_screen', value: boolean) => {
    try {
      await api.patch(`/api/teacher/lectures/${lectureId}/settings`, { [field]: value })
      setSnap((prev) => (prev ? { ...prev, lecture: { ...prev.lecture, [field]: value } } : prev))
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Не получилось')
    }
  }

  const addTopic = async () => {
    const title = topic.trim()
    if (!title) return
    try {
      await api.post(`/api/teacher/lectures/${lectureId}/topics`, { title })
      setTopic('')
      message.success(`Тема «${title}» отмечена`)
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Не получилось')
    }
  }

  const finish = async () => {
    try {
      await api.post(`/api/teacher/lectures/${lectureId}/finish`)
      navigate(`/teacher/lectures/${lectureId}/report`)
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Не получилось')
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl(lecture.code))
      message.success('Ссылка скопирована')
    } catch {
      message.info(joinUrl(lecture.code))
    }
  }

  const statusExtra = (
    <Flex gap={8} align="center">
      <Badge status={socket === 'online' ? 'success' : socket === 'connecting' ? 'processing' : 'error'} />
      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
        {socket === 'online' ? 'в эфире' : socket === 'connecting' ? 'подключение…' : 'обновление раз в 4 с'}
      </Typography.Text>
    </Flex>
  )

  return (
    <AppShell
      wide
      crumbs={[{ title: 'Мои лекции', to: '/teacher' }, { title: lecture.title }]}
      nav={teacherNav}
      extra={statusExtra}
    >
      {!live && (
        <Alert
          type="info"
          showIcon
          title="Лекция завершена"
          action={
            <Link to={`/teacher/lectures/${lectureId}/report`}>
              <Button size="small">Открыть отчёт</Button>
            </Link>
          }
        />
      )}
      <div className="panel">
        <div className="panel__main">
          <Card>
            <Flex vertical gap={12}>
              <Flex justify="space-between" align="flex-start" gap={12} wrap>
                <Flex vertical gap={2}>
                  <Typography.Text type="secondary">Непонятно сейчас</Typography.Text>
                  <Flex align="baseline" gap={10}>
                    <span className="big-number" style={{ color: levelColor }}>
                      {confusion.percent}%
                    </span>
                    <Typography.Text type="secondary">
                      {confusion.count} из {Math.max(confusion.online, confusion.count)} за последние{' '}
                      {Math.round(confusion.window_s / 60)} мин
                    </Typography.Text>
                  </Flex>
                </Flex>
                <Flex gap={8} align="center">
                  <Users size={16} color="rgba(255,255,255,0.45)" />
                  <Typography.Text>
                    {countLabel(snap.online, 'студент', 'студента', 'студентов')} на связи
                  </Typography.Text>
                </Flex>
              </Flex>
              <Progress percent={confusion.percent} showInfo={false} strokeColor={levelColor} railColor="#303030" />
              <ConfusionChart timeline={snap.timeline} topics={snap.topics} startedAt={lecture.started_at} />
            </Flex>
          </Card>

          {live && (
            <Card size="small">
              <Flex gap={8} wrap>
                <Input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onPressEnter={addTopic}
                  maxLength={120}
                  placeholder="Новая тема, например «АЧХ фильтра»"
                  style={{ flex: 1, minWidth: 200 }}
                  aria-label="Название новой темы"
                />
                <Button icon={<Flag size={16} />} onClick={addTopic} disabled={!topic.trim()}>
                  Новая тема
                </Button>
              </Flex>
              {snap.topics.length > 0 && (
                <Flex gap={6} wrap style={{ marginTop: 10 }}>
                  {snap.topics.map((t) => (
                    <Tag key={t.id} variant="filled">
                      {formatTime(t.created_at)} · {t.title}
                    </Tag>
                  ))}
                </Flex>
              )}
            </Card>
          )}

          <Card
            title={
              <Flex gap={8} align="center">
                Топ вопросов
                <Tag variant="filled">всего {snap.counts.open}</Tag>
              </Flex>
            }
            extra={
              <Button
                type="text"
                size="small"
                icon={<RefreshCw size={14} />}
                onClick={() => applyTop(latestTop.current)}
                title="Обновить порядок"
              >
                {topAt ? formatTime(topAt.toISOString()) : ''}
              </Button>
            }
          >
            {top.length === 0 ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Открытых вопросов нет" />
            ) : (
              <Flex vertical gap={12}>
                {top.map((q, index) => (
                  <div key={q.id} className="top-q">
                    <span className="top-q__rank">{index + 1}</span>
                    <Flex vertical gap={8} style={{ flex: 1, minWidth: 0 }}>
                      <Typography.Text className="top-q__text">{q.text}</Typography.Text>
                      <Flex gap={8} align="center" wrap>
                        <Tag icon={<ThumbsUp size={12} style={{ marginInlineEnd: 4 }} />} variant="filled">
                          {q.votes}
                        </Tag>
                        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                          {formatTime(q.created_at)}
                        </Typography.Text>
                      </Flex>
                    </Flex>
                    <Flex vertical gap={6} className="top-q__actions">
                      <Button
                        type="primary"
                        icon={<Check size={16} />}
                        loading={busy === q.id}
                        onClick={() => answered(q.id)}
                      >
                        Отвечено
                      </Button>
                      <Popconfirm
                        title="Открыть имя автора?"
                        description="Вопрос скроется, автор не сможет писать до конца пары. Раскрытие записывается в журнал."
                        okText="Да, это оскорбление"
                        cancelText="Отмена"
                        okButtonProps={{ danger: true }}
                        onConfirm={() => abuse(q.id)}
                      >
                        <Button danger disabled={busy === q.id}>
                          Оскорбление
                        </Button>
                      </Popconfirm>
                    </Flex>
                  </div>
                ))}
              </Flex>
            )}
          </Card>
        </div>

        <div className="panel__side">
          <Card>
            <Flex vertical align="center" gap={12}>
              <div className="qr-box">
                <QRCodeSVG
                  value={joinUrl(lecture.code)}
                  size={196}
                  level="M"
                  marginSize={2}
                  bgColor="#ffffff"
                  fgColor="#141414"
                />
              </div>
              <Typography.Text type="secondary">Код лекции</Typography.Text>
              <span className="join-code">{lecture.code}</span>
              <Flex gap={8} wrap justify="center">
                <Button
                  type="primary"
                  icon={<MonitorPlay size={16} />}
                  onClick={() => window.open(`/screen/${lecture.code}`, '_blank', 'noopener')}
                >
                  Экран проектора
                </Button>
                <Button icon={<Copy size={16} />} onClick={copyLink}>
                  Ссылка
                </Button>
              </Flex>
              {floatingSupported && (
                <Button
                  block
                  icon={<PictureInPicture2 size={16} />}
                  onClick={async () => {
                    if (floating.win) return floating.close()
                    if (!(await floating.open()))
                      message.error('Браузер не дал открыть окно. Разрешите всплывающие окна для сайта')
                  }}
                >
                  {floating.win ? 'Закрыть плавающее окно' : 'Плавающее окно поверх презентации'}
                </Button>
              )}
              {floating.win && (
                <Typography.Text type="secondary" style={{ fontSize: 12, textAlign: 'center' }}>
                  Перетащите окно на экран проектора и запустите презентацию.
                </Typography.Text>
              )}
            </Flex>
          </Card>

          <Card size="small">
            <Flex vertical gap={12}>
              <Flex justify="space-between" align="center" gap={12}>
                <Typography.Text>Принимать вопросы</Typography.Text>
                <Switch
                  checked={lecture.questions_enabled}
                  disabled={!live}
                  onChange={(v) => toggle('questions_enabled', v)}
                  aria-label="Принимать вопросы"
                />
              </Flex>
              <Flex justify="space-between" align="center" gap={12}>
                <Flex vertical>
                  <Typography.Text>Топ-3 на проекторе</Typography.Text>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    Без этого вопросы видите только вы
                  </Typography.Text>
                </Flex>
                <Switch
                  checked={lecture.show_top_on_screen}
                  onChange={(v) => toggle('show_top_on_screen', v)}
                  aria-label="Показывать топ-3 на проекторе"
                />
              </Flex>
            </Flex>
          </Card>

          <Card size="small">
            <Flex justify="space-around" align="center">
              <Stat label="открыто" value={snap.counts.open} />
              <Stat label="отвечено" value={snap.counts.answered} />
              <Stat label="скрыто" value={snap.counts.hidden} />
            </Flex>
          </Card>

          {live ? (
            <Popconfirm
              title="Завершить лекцию?"
              description="Отметки и вопросы перестанут приниматься, откроется отчёт."
              okText="Завершить"
              cancelText="Отмена"
              onConfirm={finish}
            >
              <Button block>Завершить лекцию</Button>
            </Popconfirm>
          ) : (
            <Link to={`/teacher/lectures/${lectureId}/report`}>
              <Button block type="primary">
                Отчёт по лекции
              </Button>
            </Link>
          )}
        </div>
      </div>

      {floating.win && <FloatingScreen win={floating.win} lecture={lecture} top={snap.top} />}
      <Modal
        open={revealed !== null}
        title="Автор оскорбления"
        onCancel={() => setRevealed(null)}
        footer={<Button onClick={() => setRevealed(null)}>Закрыть</Button>}
      >
        {revealed && (
          <Flex vertical gap={8}>
            <Typography.Text strong style={{ fontSize: 18 }}>
              {revealed.author.full_name}
            </Typography.Text>
            {revealed.author.group_name && <Tag variant="filled">{revealed.author.group_name}</Tag>}
            <Typography.Text type="secondary">
              Вопрос скрыт, автор не сможет писать до конца лекции. Раскрытие записано в журнал.
            </Typography.Text>
          </Flex>
        )}
      </Modal>
    </AppShell>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Flex vertical align="center">
      <Typography.Text strong style={{ fontSize: 20 }}>
        {value}
      </Typography.Text>
      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
        {label}
      </Typography.Text>
    </Flex>
  )
}
