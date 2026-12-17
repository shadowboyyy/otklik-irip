import { CalendarDays, Search, Copy } from 'lucide-react'
import { joinUrl } from '../lib/urls'
import { useAuth } from '../auth/context'
import { useJournal, rooms, times } from '../pulse/schedule'
import { App, Button, Card, Empty, Flex, Input, Skeleton, Tag, Typography } from 'antd'
import { BarChart3, FileText, MonitorPlay, Radio } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { LecturePublic } from '../api/types'
import { useTeacherLectures } from '../api/useTeacherLectures'
import { AppShell, PageTitle, SectionDivider } from '../components/AppShell'
import { teacherNav } from '../components/navs'
import { ServiceTile, TileGrid } from '../components/ServiceTile'
import { countLabel, formatDateTime } from '../lib/format'

/** Главная преподавателя: плитки и список лекций. */
export function TeacherHome() {
  const { lectures, error } = useTeacherLectures()
  const { user } = useAuth()
  const { j, error: journalError } = useJournal(user?.id)
  const { message } = App.useApp()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const index = j?.subjects.findIndex((subject) => subject.owner) ?? -1
  const pair = j?.subjects[index]
  const discussion = j?.discussions.find((d) => d.slot === j.today + '-' + (index + 1))
  const history = lectures?.filter((l) => l.id !== discussion?.lecture_id)
  const filtered = history?.filter((l) =>
    [l.title, l.discipline, ...l.groups].join(' ').toLowerCase().includes(search.trim().toLowerCase()),
  )
  async function openPair() {
    setBusy(true)
    try {
      const lecture = discussion
        ? { id: discussion.lecture_id, status: discussion.status }
        : await api.post<LecturePublic>('/api/pulse/start/' + (index + 1))
      navigate('/teacher/lectures/' + lecture.id + (lecture.status === 'finished' ? '/report' : ''))
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Не удалось открыть занятие')
    } finally {
      setBusy(false)
    }
  }
  const live = lectures?.find((l) => l.status === 'live')

  return (
    <AppShell crumbs={[{ title: 'Мои лекции' }]} nav={teacherNav}>
      <PageTitle>Кабинет преподавателя</PageTitle>
      {pair && j && (
        <Card size="small">
          <Flex vertical gap={12}>
            <Flex gap={8} align="center" wrap>
              <CalendarDays size={17} color="#4096ff" />
              <Typography.Text strong>Сегодня · Пульс</Typography.Text>
              {discussion && (discussion.status === 'live' ? <Tag color="success">Идёт</Tag> : <Tag>Завершена</Tag>)}
            </Flex>
            <Flex vertical gap={4}>
              <Typography.Title level={5} style={{ margin: 0 }}>
                {pair.title}
              </Typography.Title>
              <Typography.Text type="secondary">
                {times[index]} · {rooms[index]} · {countLabel(j.groups.length, 'группа', 'группы', 'групп')}
              </Typography.Text>
              {discussion && (
                <Typography.Text>
                  {countLabel(discussion.total, 'вопрос', 'вопроса', 'вопросов')} ·{' '}
                  {discussion.total - discussion.answered} без ответа
                </Typography.Text>
              )}
            </Flex>
            <Flex gap={8} wrap>
              <Button style={{ flex: 1 }} size="large" type="primary" loading={busy} onClick={openPair}>
                {!discussion ? 'Начать Отклик' : discussion.status === 'live' ? 'Открыть панель' : 'Отчёт и ответы'}
              </Button>
              {discussion?.status === 'live' && (
                <Button
                  size="large"
                  href={'/teacher/lectures/' + discussion.lecture_id + '/report'}
                  icon={<FileText size={17} />}
                >
                  Отчёт
                </Button>
              )}
            </Flex>
          </Flex>
        </Card>
      )}
      <SectionDivider>Сервисы</SectionDivider>
      <TileGrid>
        {live && live.id === discussion?.lecture_id ? (
          <ServiceTile
            title="Скопировать ссылку"
            icon={Copy}
            color="blue"
            onClick={async () => {
              const url = joinUrl(live.code)
              try {
                await navigator.clipboard.writeText(url)
                message.success('Ссылка на лекцию скопирована')
              } catch {
                message.info(url)
              }
            }}
          />
        ) : (
          live && <ServiceTile title="Идёт сейчас" icon={Radio} color="orange" to={`/teacher/lectures/${live.id}`} />
        )}
        {live && (
          <ServiceTile
            title="Экран проектора"
            icon={MonitorPlay}
            color="teal"
            onClick={() => window.open(`/screen/${live.code}`, '_blank', 'noopener')}
          />
        )}
        <ServiceTile title="Сравнение лекций" icon={BarChart3} color="lime" to="/teacher/courses" />
      </TileGrid>

      {history?.length !== 0 && <SectionDivider>{pair ? 'Другие лекции' : 'История лекций'}</SectionDivider>}
      {history && history.length > 3 && (
        <Input
          allowClear
          prefix={<Search size={16} />}
          placeholder="Название, дисциплина или группа"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      )}
      {history && history.length > 0 && filtered?.length === 0 && (
        <Empty description="Лекции не найдены" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}
      {error && <Typography.Text type="danger">{error}</Typography.Text>}
      {!lectures && !error && <Skeleton active />}
      {journalError && <Typography.Text type="danger">{journalError}</Typography.Text>}
      {j && !pair && lectures?.length === 0 && <Empty description="На сегодня нет занятий" />}
      <Flex vertical gap={8}>
        {filtered?.map((lecture) => (
          <Card key={lecture.id} size="small">
            <Flex justify="space-between" align="center" gap={12} wrap>
              <Flex vertical gap={4} style={{ minWidth: 0, flex: 1 }}>
                <Flex gap={8} align="center" wrap>
                  <Typography.Text strong>{lecture.title}</Typography.Text>
                  {lecture.status === 'live' ? <Tag color="success">идёт</Tag> : <Tag>завершена</Tag>}
                </Flex>
                <Typography.Text type="secondary">
                  {lecture.discipline !== lecture.title && lecture.discipline + ' · '}
                  {formatDateTime(lecture.started_at)}
                </Typography.Text>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {countLabel(lecture.signals_total, 'отметка', 'отметки', 'отметок')} «Непонятно» ·{' '}
                  {countLabel(lecture.questions_total, 'вопрос', 'вопроса', 'вопросов')}
                </Typography.Text>
              </Flex>
              <Flex gap={8}>
                {lecture.status === 'live' && (
                  <Link to={`/teacher/lectures/${lecture.id}`}>
                    <Button type="primary">Открыть</Button>
                  </Link>
                )}
                <Link to={`/teacher/lectures/${lecture.id}/report`}>
                  <Button icon={<FileText size={16} />}>Отчёт</Button>
                </Link>
              </Flex>
            </Flex>
          </Card>
        ))}
      </Flex>
    </AppShell>
  )
}
