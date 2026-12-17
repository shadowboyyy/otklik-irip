import { AnswerEditor, CourseFaq, WrittenReply } from '../components/FollowUp'
import { App, Button, Card, Empty, Flex, Result, Select, Skeleton, Table, Tag, Typography } from 'antd'
import { Download, Printer, ThumbsUp } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { CourseOut, LectureReport, Question } from '../api/types'
import { useTeacherLectures } from '../api/useTeacherLectures'
import { AppShell, PageTitle, SectionDivider } from '../components/AppShell'
import { ConfusionChart } from '../components/ConfusionChart'
import { LectureInfo } from '../components/LectureInfo'
import { teacherNav } from '../components/navs'
import { formatDate, formatTime } from '../lib/format'
import './ReportPages.css'

function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <Card size="small" className="stat">
      <Typography.Text type="secondary">{label}</Typography.Text>
      <div className="stat__value">{value}</div>
      {hint && (
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          {hint}
        </Typography.Text>
      )}
    </Card>
  )
}

function QuestionList({ items, empty, saved }: { items: Question[]; empty: string; saved?: () => void }) {
  if (!items.length) return <Typography.Text type="secondary">{empty}</Typography.Text>
  return (
    <Flex vertical gap={8}>
      {items.map((q) => (
        <Flex key={q.id} gap={12} align="flex-start" justify="space-between" className="report-q">
          <div style={{ minWidth: 0 }}>
            <Typography.Text style={{ overflowWrap: 'anywhere' }}>{q.text}</Typography.Text>
            {q.answer && <WrittenReply text={q.answer} />}
            <Flex gap={6} wrap style={{ marginTop: 8 }}>
              {saved && <AnswerEditor question={q} saved={saved} />}
              {q.faq_title && <Tag color="blue">В базе курса</Tag>}
              {q.status === 'answered' && <Tag color="green">Полезно · {q.helpful_count}</Tag>}
            </Flex>
          </div>
          <Tag variant="filled" icon={<ThumbsUp size={12} style={{ marginInlineEnd: 4 }} />}>
            {q.votes}
          </Tag>
        </Flex>
      ))}
    </Flex>
  )
}

/** Отчёт после лекции: где потеряли аудиторию и какие вопросы остались. */
export function ReportPage() {
  const [version, setVersion] = useState(0)
  const [exporting, setExporting] = useState(false)
  const { message } = App.useApp()
  const lectureId = Number(useParams().id)
  const [report, setReport] = useState<LectureReport | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    api
      .get<LectureReport>(`/api/teacher/lectures/${lectureId}/report`)
      .then((data) => {
        if (active) setReport(data)
      })
      .catch((e: unknown) => active && setError(e instanceof ApiError ? e.message : 'Не удалось загрузить отчёт'))
    return () => {
      active = false
    }
  }, [lectureId, version])

  if (error) {
    return (
      <AppShell crumbs={[{ title: 'Мои лекции', to: '/teacher' }, { title: 'Отчёт' }]} nav={teacherNav}>
        <Result status="warning" title={error} />
      </AppShell>
    )
  }
  if (!report) {
    return (
      <AppShell crumbs={[{ title: 'Мои лекции', to: '/teacher' }, { title: 'Отчёт' }]} nav={teacherNav}>
        <Skeleton active />
      </AppShell>
    )
  }

  const { lecture } = report
  const saved = lecture.status === 'finished' ? () => setVersion((v) => v + 1) : undefined
  async function download() {
    setExporting(true)
    try {
      const [pdf, latest] = await Promise.all([
        import('../lib/reportPdf'),
        api.get<LectureReport>(`/api/teacher/lectures/${lectureId}/report`),
      ])
      await pdf.downloadReport(latest)
      setReport(latest)
    } catch {
      message.error('Не удалось создать PDF. Попробуйте ещё раз или воспользуйтесь печатью.')
    } finally {
      setExporting(false)
    }
  }
  const base = Math.max(report.peak_online, report.participants, 1)

  return (
    <AppShell
      wide
      crumbs={[{ title: 'Мои лекции', to: '/teacher' }, { title: `Отчёт: ${lecture.title}` }]}
      nav={teacherNav}
      extra={
        <Button icon={<Printer size={16} />} onClick={() => window.print()} className="no-print">
          Печать
        </Button>
      }
    >
      <LectureInfo lecture={lecture} />
      <Button className="no-print" type="primary" icon={<Download size={16} />} onClick={download} loading={exporting}>
        Скачать отчёт в PDF
      </Button>
      <div className="stats">
        <StatCard label="Длительность" value={`${report.duration_min} мин`} />
        <StatCard label="На связи (пик)" value={report.peak_online} hint="студентов одновременно" />
        <StatCard label="Участвовали" value={report.participants} hint="отмечали, спрашивали или голосовали" />
        <StatCard label="«Непонятно»" value={report.signals_total} hint="нажатий за лекцию" />
      </div>

      <Card title="Когда аудитория теряла нить">
        <ConfusionChart
          timeline={report.timeline}
          topics={report.topics.map((t, id) => ({ id, title: t.title, created_at: t.started_at }))}
          startedAt={lecture.started_at}
          height={200}
        />
        {report.peaks.length > 0 && (
          <Flex vertical gap={6} style={{ marginTop: 12 }}>
            {report.peaks.map((p) => (
              <Typography.Text key={p.minute}>
                <Tag color="error">{formatTime(p.at)}</Tag>
                {p.count} чел. ({Math.round((100 * p.count) / base)}%){p.topic ? ` — тема «${p.topic}»` : ''}
              </Typography.Text>
            ))}
          </Flex>
        )}
      </Card>

      {report.topics.length > 0 && (
        <Card title="По темам">
          <Table
            size="small"
            pagination={false}
            rowKey="title"
            dataSource={report.topics}
            columns={[
              { title: 'Начало', dataIndex: 'started_at', render: (v: string) => formatTime(v), width: 90 },
              { title: 'Тема', dataIndex: 'title' },
              {
                title: 'Не поняли',
                dataIndex: 'students',
                render: (v: number) => `${v} чел. (${Math.round((100 * v) / base)}%)`,
                sorter: (a, b) => a.students - b.students,
              },
              { title: 'Вопросов', dataIndex: 'questions', width: 100 },
            ]}
          />
        </Card>
      )}

      {lecture.status === 'finished' && (
        <Typography.Text type="secondary">
          К концу пары разобрано {report.answered_by_end} из {report.answered.length + report.unanswered.length}. После
          пары получили ответ ещё {report.answered.length - report.answered_by_end}.
        </Typography.Text>
      )}
      <div className="report-columns">
        <Card title={`Остались без ответа · ${report.unanswered.length}`}>
          <QuestionList saved={saved} items={report.unanswered} empty="Все вопросы разобраны" />
        </Card>
        <Card title={`Отвечено · ${report.answered.length}`}>
          <QuestionList saved={saved} items={report.answered} empty="Отвеченных вопросов нет" />
        </Card>
      </div>
      <CourseFaq key={lectureId + ':' + version} lectureId={lectureId} />
      {report.hidden_count > 0 && (
        <Typography.Text type="secondary">
          Скрыто как оскорбление: {report.hidden_count}. Раскрытий автора в журнале: {report.disclosures}
        </Typography.Text>
      )}
      <Link to={`/teacher/courses?discipline=${encodeURIComponent(lecture.discipline)}`} className="no-print">
        <Button block>Сравнить с другими лекциями курса</Button>
      </Link>
    </AppShell>
  )
}

/** Сравнение лекций одной дисциплины. */
export function CoursePage() {
  const { lectures } = useTeacherLectures()
  const [params, setParams] = useSearchParams()
  const disciplines = useMemo(() => Array.from(new Set((lectures ?? []).map((l) => l.discipline))), [lectures])
  const discipline = params.get('discipline') ?? disciplines[0] ?? null
  const [loaded, setCourse] = useState<CourseOut | null>(null)
  const course = loaded && loaded.discipline === discipline ? loaded : null

  useEffect(() => {
    if (!discipline) return
    api
      .get<CourseOut>(`/api/teacher/courses?discipline=${encodeURIComponent(discipline)}`)
      .then(setCourse)
      .catch(() => setCourse({ discipline, lectures: [] }))
  }, [discipline])

  return (
    <AppShell wide crumbs={[{ title: 'Мои лекции', to: '/teacher' }, { title: 'Сравнение лекций' }]} nav={teacherNav}>
      <PageTitle
        extra={
          disciplines.length > 0 && (
            <Select
              value={discipline}
              onChange={(value) => setParams({ discipline: value })}
              options={disciplines.map((d) => ({ value: d, label: d }))}
              style={{ minWidth: 240 }}
              aria-label="Дисциплина"
            />
          )
        }
      >
        Сравнение лекций курса
      </PageTitle>
      {lectures && disciplines.length === 0 && (
        <Card>
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Проведите хотя бы одну лекцию" />
        </Card>
      )}
      {discipline && !course && <Skeleton active />}
      {course && (
        <>
          <SectionDivider>Какие темы идут тяжело из пары в пару</SectionDivider>
          <Card>
            <Table
              size="small"
              rowKey="lecture_id"
              pagination={false}
              dataSource={course.lectures}
              scroll={{ x: 640 }}
              columns={[
                { title: 'Дата', dataIndex: 'started_at', render: (v: string) => formatDate(v), width: 140 },
                {
                  title: 'Лекция',
                  dataIndex: 'title',
                  render: (v: string, row) => <Link to={`/teacher/lectures/${row.lecture_id}/report`}>{v}</Link>,
                },
                {
                  title: 'Не поняли',
                  dataIndex: 'confused_percent',
                  sorter: (a, b) => a.confused_percent - b.confused_percent,
                  render: (v: number, row) => (
                    <Flex vertical gap={2}>
                      <span className="meter">
                        <span className="meter__fill" style={{ width: `${Math.min(100, v)}%` }} />
                      </span>
                      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                        {v}% · {row.students_confused} чел.
                      </Typography.Text>
                    </Flex>
                  ),
                },
                { title: 'Самая трудная тема', dataIndex: 'hardest_topic', render: (v: string | null) => v ?? '—' },
                {
                  title: 'Без ответа',
                  dataIndex: 'unanswered',
                  render: (v: number, row) => `${v} из ${row.questions}`,
                  width: 110,
                },
              ]}
            />
          </Card>
        </>
      )}
    </AppShell>
  )
}
