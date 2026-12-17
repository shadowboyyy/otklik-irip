import { App, Button, Card, Flex, Modal, Result, Spin, Tag } from 'antd'
import {
  Activity,
  ArrowLeft,
  BookMarked,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Crown,
  GraduationCap,
  Hand,
  History,
  ListOrdered,
  Lock,
  Map,
  MessageCircle,
  MessagesSquare,
  Radio,
  UserRound,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import { api, ApiError } from '../api/client'
import type { User } from '../api/types'
import { useAuth } from '../auth/context'
import { AppShell, PageTitle, SectionDivider } from '../components/AppShell'
import { CourseFaq } from '../components/FollowUp'
import { ServiceTile, TileGrid } from '../components/ServiceTile'
import { pulseNav } from '../components/navs'
import { countLabel, formatDate } from '../lib/format'
import { useCountdown } from '../lib/useCountdown'
import './Pulse.css'

import { rooms, times, useJournal, type Discussion, type Subject, type Journal } from './schedule'
const practices = ['Математический анализ', 'Программирование', 'Иностранный язык']
const days = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс']
const journalPath = (day: string) => '/pulse/journal/' + day
const detailsPath = (slot: string) => journalPath(slot.slice(0, 10)) + '/' + slot.slice(11)
function periods(date: string, today: string) {
  const count = [2, 3, 4, 5, 4, 3, 2][dayjs(date).day()]
  return date === today ? Math.max(4, count) : count
}
function calendarWeek(date: string) {
  const monday = dayjs(date).subtract((dayjs(date).day() + 6) % 7, 'day')
  const september =
    dayjs(date).month() < 8 ? dayjs(date).subtract(1, 'year').month(8).date(1) : dayjs(date).month(8).date(1)
  const week = 1 + monday.diff(september.subtract((september.day() + 6) % 7, 'day'), 'week')
  return { monday, week }
}
function Calendar({ date, today }: { date: string; today: string }) {
  const { monday, week } = calendarWeek(date)
  const month = dayjs(date).locale('ru').format('MMMM YYYY')
  return (
    <section className="p-calendar" aria-label="Расписание на неделю">
      <div className="p-month">
        <Link aria-label="Предыдущая неделя" to={journalPath(dayjs(date).subtract(7, 'day').format('YYYY-MM-DD'))}>
          <ChevronLeft size={15} />
        </Link>
        <span>
          {month[0].toUpperCase() + month.slice(1)}　-　{week} неделя
        </span>
        <Link aria-label="Следующая неделя" to={journalPath(dayjs(date).add(7, 'day').format('YYYY-MM-DD'))}>
          <ChevronRight size={15} />
        </Link>
      </div>
      <div className="p-week">
        {days.map((label, i) => {
          const day = monday.add(i, 'day'),
            iso = day.format('YYYY-MM-DD')
          return (
            <Link
              key={iso}
              to={journalPath(iso)}
              aria-label={formatDate(iso)}
              aria-current={iso === date ? 'date' : undefined}
            >
              <span>{label}</span>
              <b className={iso === today ? 'p-today' : ''}>{day.date()}</b>
              <div>
                {Array.from({ length: periods(iso, today) }, (_, k) => (
                  <i key={k} className={k < 2 ? '' : 'pr'} />
                ))}
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

function useDiscussion(discussion?: Discussion) {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const [busy, setBusy] = useState(false)
  const [left, start] = useCountdown()
  async function go(action: 'signal' | 'open' | 'mine') {
    if (busy) return
    setBusy(true)
    try {
      const d = discussion
      if (!d) return
      const id = d.lecture_id
      const suffix = '?pair=' + d.slot.slice(11) + '&day=' + d.slot.slice(0, 10)
      const path = '/api/lectures/' + id
      await api.post(path + '/join')
      if (action === 'signal') {
        const res = await api.post<{ cooldown_s: number }>(path + '/signals')
        start(res.cooldown_s)
        message.success('Сигнал отправлен преподавателю')
      } else {
        navigate('/pulse/discussion/' + id + suffix + (action === 'mine' ? '&mine=1' : ''))
      }
    } catch (e) {
      if (e instanceof ApiError && e.retryAfter) start(e.retryAfter)
      message.error(e instanceof ApiError ? e.message : 'Не удалось открыть занятие')
    } finally {
      setBusy(false)
    }
  }
  return { go, busy, left }
}

function attendance(name: string) {
  return ['Студент 04', 'Студент 09', 'Студент 19', 'Студент 24'].includes(name) ? '+' : 'Н'
}

function Row({ subject, n, date, d, user }: { subject: Subject; n: number; date: string; d?: Discussion; user: User }) {
  const { go, busy } = useDiscussion(d)
  const live = d?.status === 'live'
  return (
    <>
      {n > 1 && (
        <div className="p-break">
          <span>Перерыв</span>
          <span>{n === 3 ? 30 : 10} мин</span>
        </div>
      )}
      <article className="p-pair">
        <Link to={journalPath(date) + '/' + n}>
          <div className="p-line">
            <b className={'p-type ' + (n > 2 ? 'pr' : '')}>{n > 2 ? 'ПР' : 'ЛК'}</b>
            <span className="p-status">{attendance(user.full_name)}</span>
            <span className="p-number">{n} пара</span>
            <time>{times[n - 1]}</time>
          </div>
          <h3>{subject.title}</h3>
          <div className="p-room">
            <b>{rooms[n - 1]}</b>
            <span>{subject.teacher}</span>
          </div>
        </Link>
        {d && (
          <button className="p-live" disabled={busy} onClick={() => go('open')}>
            <span>
              {live ? <Radio size={16} /> : <MessagesSquare size={16} />}
              {live ? 'Отклик активен' : 'Ответы к лекции'}
            </span>
            <span>
              {countLabel(
                live ? d.total : d.answered,
                live ? 'вопрос' : 'ответ',
                live ? 'вопроса' : 'ответа',
                live ? 'вопросов' : 'ответов',
              )}{' '}
              <ChevronRight size={15} />
            </span>
          </button>
        )}
      </article>
    </>
  )
}

function Lesson({
  subject,
  n,
  date,
  journal,
  user,
}: {
  subject: Subject
  n: number
  date: string
  journal: Journal
  user: User
}) {
  const d = journal.discussions.find((item) => item.slot === date + '-' + n)
  const { go, busy, left } = useDiscussion(d)
  const [expanded, setExpanded] = useState(true)
  const [info, setInfo] = useState('')
  const live = d?.status === 'live'
  const type = n <= 2 ? 'ЛК' : 'ПР'
  const groups = n <= 2 ? journal.groups : [user.group_name ?? journal.groups[0]]
  const offset = user.group_name === journal.groups[1] ? 15 : 0
  return (
    <>
      <Link className="p-back" to={journalPath(date)}>
        <ArrowLeft size={18} />
        {subject.title}
      </Link>
      <section className="p-info">
        <button onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
          <GraduationCap size={16} />
          {expanded ? 'Информация о занятии' : type + ' ' + date.replaceAll('-', '.') + ' ' + times[n - 1]}
          <ChevronDown size={16} />
        </button>
        {expanded && (
          <>
            <dl>
              <dt>Тип</dt>
              <dd>
                <b className={'p-type ' + (n > 2 ? 'pr' : '')}>{type}</b>
              </dd>
              <dt>Дата</dt>
              <dd>
                {date.replaceAll('-', '.')} {times[n - 1]}
              </dd>
              <dt>Группы</dt>
              <dd>
                {groups.map((g) => (
                  <span key={g}>{g}</span>
                ))}
              </dd>
              <dt>Аудитория</dt>
              <dd>
                <span>{rooms[n - 1]}</span>В-78
              </dd>
              <dt>Преподаватели</dt>
              <dd>
                <span>{subject.teacher}</span>
              </dd>
              <dt>Статус</dt>
              <dd>
                <b className="p-status">{attendance(user.full_name)}</b>
              </dd>
            </dl>
            <button className="p-lms" onClick={() => setInfo('Курс в СДО')}>
              <BookMarked size={14} />
              Курс в СДО
            </button>
          </>
        )}
      </section>
      {n <= 2 && (
        <section className="p-panel p-otklik">
          <div className="p-line">
            <Activity size={19} color="#4096ff" />
            <strong>Отклик</strong>
            <Tag color={live ? 'success' : 'default'}>{live ? 'Активен' : d ? 'Завершён' : 'Не запущен'}</Tag>
          </div>
          {d ? (
            <>
              {!!d.mine_answered && (
                <Button type="link" onClick={() => go('mine')}>
                  Ответы на мои вопросы · {d.mine_answered}
                </Button>
              )}
              {!live && (
                <p>
                  Разобрано {d.answered} из {d.total} вопросов
                </p>
              )}
              {live && (
                <Button
                  type="primary"
                  block
                  disabled={busy || left > 0}
                  onClick={() => go('signal')}
                  icon={<CircleHelp size={17} />}
                >
                  {left ? 'Отмечено · снова через ' + left + ' с' : 'Мне непонятно'}
                </Button>
              )}
              <Button block disabled={busy} onClick={() => go('open')} icon={<MessageCircle size={16} />}>
                {live ? 'Вопросы лекции · ' + d.total : 'Посмотреть ответы'}
              </Button>
            </>
          ) : (
            <p>
              {date < journal.today
                ? 'Обсуждения на этой паре не было.'
                : 'Обсуждение появится, когда преподаватель запустит «Отклик».'}
            </p>
          )}
        </section>
      )}
      <Button block icon={<ListOrdered size={17} />} onClick={() => setInfo('Очередь')}>
        Очередь
      </Button>
      <section className="p-panel">
        <strong>Могу отметить группу</strong>
        <p>Запросить доступ на изменение статусов посещений одногруппников.</p>
        <small>
          <Lock size={14} /> Ответственный
        </small>
        <div className="p-line">
          Студент {offset ? 18 : '03'}
          <Crown size={15} />
        </div>
        <small>
          <Hand size={14} /> Желающий
        </small>
        <div>–</div>
        <Button block icon={<Hand size={16} />} onClick={() => setInfo('Поднять руку')}>
          Поднять руку
        </Button>
      </section>
      <details className="p-roster" open>
        <summary>
          {user.group_name}
          <span>
            Отмечено <em>2</em> из 15
          </span>
        </summary>
        <Button block onClick={() => setInfo('Статистика журнала')}>
          Перейти к статистике журнала
        </Button>
        <table>
          <tbody>
            {Array.from({ length: 15 }, (_, i) => {
              const name = 'Студент ' + String(offset + 1 + i).padStart(2, '0')
              return (
                <tr key={i}>
                  <td>{name}</td>
                  <td>
                    <span className="p-status">{attendance(name)}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </details>
      <Modal
        title={info}
        open={!!info}
        onCancel={() => setInfo('')}
        footer={<Button onClick={() => setInfo('')}>Закрыть</Button>}
      >
        Это элемент макета «Пульса». Доступа к вузовской СДО, очереди и журналу посещений нет.
      </Modal>
    </>
  )
}

function MyQuestions({ d, title }: { d: Discussion; title: string }) {
  const { busy, go } = useDiscussion(d)
  return (
    <Card size="small">
      <strong>{title}</strong>
      <p>
        {formatDate(d.slot.slice(0, 10))} · Получено ответов {d.mine_answered} из {d.mine}
      </p>
      <Button loading={busy} onClick={() => go('mine')}>
        Мои вопросы
      </Button>
    </Card>
  )
}

function Course({ d, title }: { d?: Discussion; title: string }) {
  const { busy, go } = useDiscussion(d)
  const [joined, setJoined] = useState(false)
  const { message } = App.useApp()
  async function open(id: number) {
    try {
      await api.post('/api/lectures/' + id + '/join')
      setJoined(true)
    } catch {
      message.error('Не удалось открыть курс')
    }
  }
  return (
    <Card size="small">
      <Flex vertical gap={12}>
        <strong>{title}</strong>
        {d ? (
          <>
            <Button loading={busy} onClick={() => go('open')}>
              Последняя лекция · {formatDate(d.slot.slice(0, 10))}
            </Button>
            {joined ? (
              <CourseFaq lectureId={d.lecture_id} showEmpty />
            ) : (
              <Button onClick={() => open(d.lecture_id)}>Частые вопросы курса</Button>
            )}
          </>
        ) : (
          <span>Разборов пока нет</span>
        )}
      </Flex>
    </Card>
  )
}

export default function Pulse() {
  const { user, ready, logout } = useAuth()
  const { day, period } = useParams()
  const { pathname } = useLocation()
  const { j, error } = useJournal(user?.role === 'student' ? user.id : undefined)
  const navigate = useNavigate()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  if (!ready) return <Spin fullscreen />
  if (!user) return <Navigate to={'/login?next=' + encodeURIComponent(pathname)} replace />
  if (user.role === 'teacher') return <Navigate to="/teacher" replace />
  if (error) return <Result title={error} extra={<Button onClick={() => window.location.reload()}>Повторить</Button>} />
  if (!j) return <Spin fullscreen />
  const date = day ?? j.today
  if (!dayjs(date).isValid() || date !== dayjs(date).format('YYYY-MM-DD')) return <Navigate to="/pulse" replace />
  const n = Number(period)
  const courses = [
    ...j.subjects,
    ...practices.map((title, i) => ({ title, owner: false, teacher: 'Преподаватель ' + (i + 3) })),
  ]
  const subjects = courses.slice(0, periods(date, j.today))
  const title = 'Журнал студента'
  const pages: Record<string, string> = {
    '/pulse/services': 'Сервисы',
    '/pulse/courses': 'Дисциплины',
    '/pulse/inbox': 'Отклик',
    '/pulse/profile': 'Профиль',
    '/pulse/map': 'Аудитории',
  }
  const page = pages[pathname]
  const current = subjects[n - 1]
  const ordered = [...j.discussions].sort((a, b) => b.slot.localeCompare(a.slot))
  if (period && !current) return <Navigate to="/pulse" replace />
  return (
    <div className={'pulse ' + (!page && !period ? 'p-schedule' : '')}>
      <AppShell
        nav={pulseNav}
        crumbs={current ? [{ title, to: journalPath(date) }, { title: current.title }] : [{ title: page ?? title }]}
      >
        {page ? (
          <>
            <PageTitle>{page}</PageTitle>
            {pathname === '/pulse/services' && (
              <TileGrid>
                <ServiceTile to="/pulse/inbox" color="blue" title="Отклик" icon={Activity} />
                <ServiceTile to="/pulse" color="teal" title="Моё расписание" icon={CalendarDays} />
                <ServiceTile to="/pulse/courses" color="orange" title="Дисциплины" icon={BookOpen} />
                <ServiceTile to="/pulse/map" color="lime" title="Аудитории" icon={Map} />
                <ServiceTile to="/pulse/profile" color="blue" title="Профиль" icon={UserRound} />
              </TileGrid>
            )}
            {pathname === '/pulse/profile' && (
              <>
                <Card>
                  {user.full_name} · {user.group_name ?? 'Преподаватель'}
                </Card>
                <p>Локальный прототип интеграции с «Пульсом». Профили, расписание и отметки вымышлены.</p>
                <Button
                  onClick={() => {
                    logout()
                    navigate('/login?next=/pulse')
                  }}
                >
                  Сменить профиль
                </Button>
              </>
            )}
            {pathname === '/pulse/courses' &&
              j.subjects.map((s, i) => (
                <Course
                  title={s.title}
                  key={s.title + ordered.find((d) => d.slot.endsWith('-' + (i + 1)))?.slot}
                  d={ordered.find((d) => d.slot.endsWith('-' + (i + 1)))}
                />
              ))}
            {pathname === '/pulse/map' &&
              subjects.map((s, i) => (
                <Link key={s.title} to={journalPath(date) + '/' + (i + 1)}>
                  <Card size="small">
                    <strong>
                      {rooms[i]} · {times[i]}
                    </strong>
                    <p>{s.title}</p>
                  </Card>
                </Link>
              ))}
            {pathname === '/pulse/inbox' && (
              <>
                <Button href="/pulse/courses">Частые вопросы по дисциплинам</Button>
                {ordered.some((d) => d.mine > 0) && (
                  <>
                    <SectionDivider>Мои вопросы и ответы</SectionDivider>
                    {ordered
                      .filter((d) => d.mine > 0)
                      .map((d) => (
                        <MyQuestions key={d.slot} d={d} title={j.subjects[Number(d.slot.slice(11)) - 1].title} />
                      ))}
                  </>
                )}
                <SectionDivider>Обсуждения и ответы</SectionDivider>
                {!ordered.length && <Link to="/pulse">Перейти в журнал занятий</Link>}
                {ordered.map((d) => (
                  <Link key={d.slot} to={detailsPath(d.slot)}>
                    <Card size="small">
                      <Tag color={d.status === 'live' ? 'green' : 'default'}>
                        {d.status === 'live' ? 'Активен' : 'Завершён'}
                      </Tag>
                      {formatDate(d.slot.slice(0, 10))}
                      <h3>{j.subjects[Number(d.slot.slice(11)) - 1].title}</h3>Разобрано {d.answered} из {d.total}
                    </Card>
                  </Link>
                ))}
              </>
            )}
          </>
        ) : current ? (
          <Lesson key={pathname} subject={current} n={n} date={date} journal={j} user={user} />
        ) : (
          <>
            <div className="p-head">
              <h2>{title}</h2>
              <Link to="/pulse" aria-label="Вернуться на сегодня">
                <History size={17} />
              </Link>
            </div>
            <div className="p-black">
              <Calendar date={date} today={j.today} />
              <div className="p-list">
                {subjects.map((s, i) => (
                  <Row
                    key={date + i}
                    date={date}
                    user={user}
                    n={i + 1}
                    subject={s}
                    d={j.discussions.find((d) => d.slot === date + '-' + (i + 1))}
                  />
                ))}
                {!subjects.length && <p>В этот день занятий нет</p>}
              </div>
            </div>
          </>
        )}
      </AppShell>
    </div>
  )
}
