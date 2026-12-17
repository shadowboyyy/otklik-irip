import { CourseFaq, HelpfulButton, WrittenReply } from '../components/FollowUp'
import { Alert, App, Button, Card, Empty, Flex, Input, Progress, Result, Segmented, Spin, Tag, Typography } from 'antd'
import { CircleHelp, Send, ShieldAlert, ThumbsUp } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { StudentPush, StudentQuestion, StudentState, VoteOut } from '../api/types'
import { useLectureSocket } from '../api/useLectureSocket'
import { AppShell, PageTitle } from '../components/AppShell'
import { LectureInfo } from '../components/LectureInfo'
import { lastLectureStore, studentNav } from '../components/navs'
import { countLabel, formatTime } from '../lib/format'
import { useCountdown } from '../lib/useCountdown'
import './StudentLecturePage.css'

type Sort = 'top' | 'new' | 'answered'
const MAX_LEN = 200

export function StudentLecturePage() {
  const lectureId = Number(useParams().id)
  const { message } = App.useApp()
  const [state, setState] = useState<StudentState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notJoined, setNotJoined] = useState(false)
  const [mine, setMine] = useState<Set<number>>(new Set())
  const [voted, setVoted] = useState<Set<number>>(new Set())
  const [params, setParams] = useSearchParams()
  const onlyMine = params.get('mine') === '1'
  const [sort, setSort] = useState<Sort>('top')
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [signalLeft, startSignal] = useCountdown()
  const [questionLeft, startQuestion] = useCountdown()

  useEffect(() => {
    lastLectureStore.set(lectureId)
    api
      .get<StudentState>(`/api/lectures/${lectureId}/state`)
      .then((s) => {
        setState(s)
        setMine(new Set(s.questions.filter((q) => q.mine).map((q) => q.id)))
        setVoted(new Set(s.questions.filter((q) => q.voted).map((q) => q.id)))
        startSignal(s.signal_wait_s)
        startQuestion(s.question_wait_s)
      })
      .catch((e: unknown) => {
        if (e instanceof ApiError && e.status === 403) setNotJoined(true)
        else setError(e instanceof ApiError ? e.message : 'Не удалось открыть лекцию')
      })
  }, [lectureId, startSignal, startQuestion])

  const onPush = useCallback((data: StudentPush) => {
    setState((prev) => {
      if (!prev || prev.lecture.id !== data.lecture.id) return prev
      const helpful = new Set(prev.questions.filter((q) => q.helpful).map((q) => q.id))
      return {
        ...prev,
        lecture: data.lecture,
        questions: data.questions.map((q) => ({
          ...q,
          mine: false,
          voted: false,
          helpful: helpful.has(q.id),
        })),
      }
    })
  }, [])
  const socket = useLectureSocket<StudentPush>({
    lectureId: state ? lectureId : null,
    channel: 'student',
    onData: onPush,
    poll: () => api.get<StudentState>(`/api/lectures/${lectureId}/state`),
  })

  const questions: StudentQuestion[] = useMemo(() => {
    const list = (state?.questions ?? [])
      .filter((q) => !onlyMine || mine.has(q.id))
      .map((q) => ({ ...q, mine: mine.has(q.id), voted: voted.has(q.id) }))
    if (sort === 'answered') return list.filter((q) => q.status === 'answered')
    if (sort === 'new') return [...list].sort((a, b) => b.created_at.localeCompare(a.created_at))
    return list
  }, [state, mine, voted, sort, onlyMine])

  if (notJoined) return <Navigate to="/join" replace />
  if (error) {
    return (
      <AppShell crumbs={[{ title: 'Лекция' }]} nav={studentNav}>
        <Result status="warning" title={error} extra={<Link to="/join">Подключиться к другой лекции</Link>} />
      </AppShell>
    )
  }
  if (!state) {
    return (
      <Flex justify="center" style={{ padding: 64 }}>
        <Spin size="large" />
      </Flex>
    )
  }

  const { lecture } = state
  const live = lecture.status === 'live'
  const signalProgress = signalLeft ? 100 - Math.round((signalLeft / state.signal_cooldown_s) * 100) : 100

  const pressConfused = async () => {
    try {
      const result = await api.post<{ cooldown_s: number }>(`/api/lectures/${lectureId}/signals`)
      startSignal(result.cooldown_s)
      message.success('Отмечено. Преподаватель увидит общий сигнал')
    } catch (e) {
      if (e instanceof ApiError && e.retryAfter) startSignal(e.retryAfter)
      message.error(e instanceof ApiError ? e.message : 'Не получилось')
    }
  }

  const send = async () => {
    setSending(true)
    try {
      const question = await api.post<StudentQuestion>(`/api/lectures/${lectureId}/questions`, { text })
      setMine((prev) => new Set(prev).add(question.id))
      setState((prev) =>
        prev && !prev.questions.some((q) => q.id === question.id)
          ? { ...prev, questions: [...prev.questions, question] }
          : prev,
      )
      setText('')
      startQuestion(state.question_cooldown_s)
      message.success('Вопрос отправлен')
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.retryAfter) startQuestion(e.retryAfter)
        if (e.status === 403 && e.message.includes('до конца')) setState((p) => (p ? { ...p, blocked: true } : p))
        message.error(e.message)
      } else {
        message.error('Не получилось отправить')
      }
    } finally {
      setSending(false)
    }
  }

  const vote = async (id: number) => {
    try {
      const result = await api.post<VoteOut>(`/api/questions/${id}/vote`)
      setVoted((prev) => {
        const next = new Set(prev)
        if (result.voted) next.add(id)
        else next.delete(id)
        return next
      })
      setState((prev) =>
        prev
          ? { ...prev, questions: prev.questions.map((q) => (q.id === id ? { ...q, votes: result.votes } : q)) }
          : prev,
      )
    } catch (e) {
      message.error(e instanceof ApiError ? e.message : 'Не получилось')
    }
  }

  const canAsk = live && lecture.questions_enabled && !state.blocked

  return (
    <AppShell crumbs={[{ title: 'Лекции', to: '/' }, { title: lecture.discipline }]} nav={studentNav}>
      <LectureInfo lecture={lecture} />

      {!live && (
        <Alert type="info" showIcon title="Лекция завершена. Ответы преподавателя доступны здесь и в истории лекций." />
      )}
      {socket === 'offline' && live && <Alert type="warning" showIcon title="Нет связи. Переподключаемся…" />}

      {live && (
        <Card>
          <Flex vertical gap={12} align="stretch">
            <Button
              type="primary"
              size="large"
              className="confused-btn"
              icon={<CircleHelp size={22} />}
              disabled={signalLeft > 0}
              onClick={pressConfused}
            >
              {signalLeft > 0 ? `Отмечено · снова через ${signalLeft} с` : 'Мне непонятно'}
            </Button>
            {signalLeft > 0 && <Progress percent={signalProgress} showInfo={false} size="small" />}
            <Typography.Text type="secondary" style={{ textAlign: 'center' }}>
              Анонимно. Преподаватель видит только, сколько человек сейчас не понимает.
            </Typography.Text>
          </Flex>
        </Card>
      )}

      {live && (
        <Card>
          <Flex vertical gap={12}>
            <Typography.Text strong style={{ fontSize: 16 }}>
              Задать вопрос
            </Typography.Text>
            {state.blocked ? (
              <Alert type="error" showIcon title="Вы не можете задавать вопросы до конца этой лекции." />
            ) : !lecture.questions_enabled ? (
              <Alert type="info" showIcon title="Преподаватель сейчас не принимает вопросы." />
            ) : (
              <>
                <Input.TextArea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={MAX_LEN}
                  showCount
                  className="ask-input"
                  autoSize={{ minRows: 2, maxRows: 5 }}
                  placeholder="Например: почему на частоте среза сигнал не пропадает совсем?"
                  aria-label="Текст вопроса"
                />
                <Button
                  type="primary"
                  icon={<Send size={16} />}
                  disabled={!canAsk || text.trim().length < 3 || questionLeft > 0}
                  loading={sending}
                  onClick={send}
                >
                  {questionLeft > 0 ? `Следующий вопрос через ${questionLeft} с` : 'Отправить'}
                </Button>
              </>
            )}
            <Flex gap={8} align="flex-start">
              <ShieldAlert size={16} color="#d89614" style={{ flexShrink: 0, marginTop: 3 }} />
              <Typography.Text type="secondary">
                Вопросы анонимны. За оскорбления преподаватель увидит ваше имя и группу.
              </Typography.Text>
            </Flex>
          </Flex>
        </Card>
      )}

      <CourseFaq
        key={JSON.stringify([lectureId, ...questions.filter((q) => q.faq_title).map((q) => [q.faq_title, q.answer])])}
        lectureId={lectureId}
      />
      {onlyMine && (
        <Button
          onClick={() =>
            setParams((p) => {
              p.delete('mine')
              return p
            })
          }
        >
          Показать вопросы всего потока
        </Button>
      )}
      <PageTitle
        extra={
          <Segmented<Sort>
            value={sort}
            onChange={setSort}
            options={[
              { value: 'top', label: 'Популярные' },
              { value: 'new', label: 'Новые' },
              { value: 'answered', label: 'Разобранные' },
            ]}
          />
        }
      >
        {onlyMine ? 'Мои вопросы' : 'Вопросы'} · {questions.length}
      </PageTitle>

      {questions.length === 0 ? (
        <Card>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              sort === 'answered'
                ? 'Разобранных вопросов пока нет'
                : live
                  ? 'Вопросов пока нет. Будьте первым.'
                  : 'На лекции не было вопросов'
            }
          />
        </Card>
      ) : (
        <Flex vertical gap={8}>
          {questions.map((q) => (
            <Card
              key={q.id}
              size="small"
              className={q.status === 'answered' ? 'question question--answered' : 'question'}
            >
              <Flex gap={12} align="flex-start" justify="space-between">
                <Flex vertical gap={6} style={{ minWidth: 0 }}>
                  <Typography.Text className="question__text">{q.text}</Typography.Text>
                  <Flex gap={6} align="center" wrap>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      {formatTime(q.created_at)}
                    </Typography.Text>
                    {q.mine && <Tag variant="filled">Ваш вопрос</Tag>}
                    {q.status === 'answered' && <Tag color="success">Отвечено</Tag>}
                  </Flex>
                </Flex>
                <Button
                  className="vote-btn"
                  type={q.voted ? 'primary' : 'default'}
                  disabled={q.mine || q.status !== 'open' || !live}
                  onClick={() => vote(q.id)}
                  aria-pressed={q.voted}
                  aria-label={`Поддержать вопрос, сейчас ${countLabel(q.votes, 'голос', 'голоса', 'голосов')}`}
                  icon={<ThumbsUp size={16} />}
                >
                  {q.votes}
                </Button>
              </Flex>
              {q.answer && <WrittenReply text={q.answer} />}
              {q.status === 'answered' && (
                <HelpfulButton
                  id={q.id}
                  checked={q.helpful}
                  count={q.helpful_count}
                  onChange={(helpful, helpful_count) =>
                    setState(
                      (prev) =>
                        prev && {
                          ...prev,
                          questions: prev.questions.map((item) =>
                            item.id === q.id ? { ...item, helpful, helpful_count } : item,
                          ),
                        },
                    )
                  }
                />
              )}
            </Card>
          ))}
        </Flex>
      )}
    </AppShell>
  )
}
