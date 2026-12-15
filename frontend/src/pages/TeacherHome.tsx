import { AutoComplete, App, Button, Card, Empty, Flex, Form, Input, Select, Skeleton, Tag, Typography } from 'antd'
import { BarChart3, FileText, MonitorPlay, Plus, Radio } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { LectureListItem } from '../api/types'
import { useTeacherLectures } from '../api/useTeacherLectures'
import { AppShell, PageTitle, SectionDivider } from '../components/AppShell'
import { teacherNav } from '../components/navs'
import { ServiceTile, TileGrid } from '../components/ServiceTile'
import { countLabel, formatDateTime } from '../lib/format'

/** Главная преподавателя: плитки и список лекций. */
export function TeacherHome() {
  const { lectures, error } = useTeacherLectures()
  const live = lectures?.find((l) => l.status === 'live')

  return (
    <AppShell crumbs={[{ title: 'Мои лекции' }]} nav={teacherNav}>
      <PageTitle>Сервисы</PageTitle>
      <TileGrid>
        <ServiceTile title="Начать лекцию" icon={Plus} color="purple" to="/teacher/new" />
        {live && <ServiceTile title="Идёт сейчас" icon={Radio} color="orange" to={`/teacher/lectures/${live.id}`} />}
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

      <SectionDivider>Мои лекции</SectionDivider>
      {error && <Typography.Text type="danger">{error}</Typography.Text>}
      {!lectures && !error && <Skeleton active />}
      {lectures?.length === 0 && (
        <Card>
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Лекций пока нет">
            <Link to="/teacher/new">
              <Button type="primary">Начать первую лекцию</Button>
            </Link>
          </Empty>
        </Card>
      )}
      <Flex vertical gap={8}>
        {lectures?.map((lecture) => (
          <Card key={lecture.id} size="small">
            <Flex justify="space-between" align="center" gap={12} wrap>
              <Flex vertical gap={4} style={{ minWidth: 0, flex: 1 }}>
                <Flex gap={8} align="center" wrap>
                  <Typography.Text strong>{lecture.title}</Typography.Text>
                  {lecture.status === 'live' ? <Tag color="success">идёт</Tag> : <Tag>завершена</Tag>}
                </Flex>
                <Typography.Text type="secondary">
                  {lecture.discipline} · {formatDateTime(lecture.started_at)}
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

interface NewLectureForm {
  title: string
  discipline: string
  groups: string[]
}

/** Новая лекция: создаётся и сразу запускается. */
export function NewLecturePage() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const { lectures } = useTeacherLectures()
  const [busy, setBusy] = useState(false)
  const disciplines = useMemo(
    () => Array.from(new Set((lectures ?? []).map((l) => l.discipline))).map((value) => ({ value })),
    [lectures],
  )
  const knownGroups = useMemo(
    () => Array.from(new Set((lectures ?? []).flatMap((l) => l.groups))).map((value) => ({ value, label: value })),
    [lectures],
  )

  const submit = async (values: NewLectureForm) => {
    setBusy(true)
    try {
      const lecture = await api.post<LectureListItem>('/api/teacher/lectures', values)
      navigate(`/teacher/lectures/${lecture.id}`, { replace: true })
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Не удалось создать лекцию')
      setBusy(false)
    }
  }

  return (
    <AppShell crumbs={[{ title: 'Мои лекции', to: '/teacher' }, { title: 'Новая лекция' }]} nav={teacherNav}>
      <PageTitle>Новая лекция</PageTitle>
      <Card>
        <Form<NewLectureForm> layout="vertical" requiredMark={false} onFinish={submit} initialValues={{ groups: [] }}>
          <Form.Item name="discipline" label="Дисциплина" rules={[{ required: true, message: 'Укажите дисциплину' }]}>
            <AutoComplete options={disciplines} placeholder="Теория электрических цепей" maxLength={200} />
          </Form.Item>
          <Form.Item name="title" label="Тема лекции" rules={[{ required: true, message: 'Укажите тему' }]}>
            <Input placeholder="Лекция 5. Частотные фильтры" maxLength={200} />
          </Form.Item>
          <Form.Item name="groups" label="Группы" extra="Можно ввести свои: напишите и нажмите Enter">
            <Select
              mode="tags"
              options={knownGroups}
              placeholder="ГР-01-25"
              maxCount={12}
              tokenSeparators={[' ', ';']}
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={busy}>
            Начать лекцию
          </Button>
        </Form>
      </Card>
      <Typography.Text type="secondary">
        После запуска появится QR-код. Выведите его на проектор, и студенты подключатся с телефонов.
      </Typography.Text>
    </AppShell>
  )
}
