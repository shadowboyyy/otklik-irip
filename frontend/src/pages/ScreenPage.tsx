import { Result, Spin, Typography } from 'antd'
import { ThumbsUp } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { ScreenSnapshot } from '../api/types'
import { useLectureSocket } from '../api/useLectureSocket'
import { joinPageHint, joinUrl } from '../lib/urls'
import './ScreenPage.css'

/**
 * Экран для проектора. Открывается без входа по коду лекции.
 * Вопросы появляются здесь только если преподаватель включил «Топ-3 на проекторе».
 */
export function ScreenPage() {
  const { code = '' } = useParams()
  const [snap, setSnap] = useState<ScreenSnapshot | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<ScreenSnapshot>(`/api/screen/${encodeURIComponent(code)}`)
      .then(setSnap)
      .catch((e: unknown) => setError(e instanceof ApiError ? e.message : 'Лекция не найдена'))
  }, [code])

  const onData = useCallback((data: ScreenSnapshot) => setSnap(data), [])
  const pollScreen = useCallback(() => api.get<ScreenSnapshot>(`/api/screen/${encodeURIComponent(code)}`), [code])
  useLectureSocket<ScreenSnapshot>({
    lectureId: snap?.lecture.id ?? null,
    channel: 'screen',
    code,
    onData,
    poll: pollScreen,
  })

  if (error) return <Result status="404" title={error} />
  if (!snap) {
    return (
      <div className="screen screen--center">
        <Spin size="large" />
      </div>
    )
  }

  const { lecture } = snap
  const showTop = lecture.show_top_on_screen && snap.top.length > 0
  const joinPage = joinPageHint()

  if (lecture.status !== 'live') {
    return (
      <div className="screen screen--center">
        <Typography.Title level={2}>Лекция завершена</Typography.Title>
        <Typography.Text type="secondary">Спасибо за обратную связь!</Typography.Text>
      </div>
    )
  }

  return (
    <div className={`screen ${showTop ? 'screen--split' : ''}`}>
      <section className="screen__join">
        <Typography.Text className="screen__discipline">{lecture.discipline}</Typography.Text>
        <Typography.Title level={1} className="screen__title">
          {lecture.title}
        </Typography.Title>
        <div className="screen__qr">
          <QRCodeSVG
            value={joinUrl(lecture.code)}
            size={512}
            level="M"
            marginSize={2}
            style={{ width: '100%', height: '100%' }}
          />
        </div>
        <div className="screen__hint">
          Наведите камеру телефона. Или откройте <b>{joinPage}</b> и введите код
        </div>
        <div className="screen__code">{lecture.code}</div>
        <div className="screen__legend">«Мне непонятно» и вопросы — анонимно</div>
      </section>
      {showTop && (
        <section className="screen__top">
          <Typography.Title level={2} className="screen__top-title">
            Вопросы аудитории
          </Typography.Title>
          {snap.top.map((q, index) => (
            <div key={q.id} className="screen__q">
              <span className="screen__rank">{index + 1}</span>
              <span className="screen__q-text">{q.text}</span>
              <span className="screen__votes">
                <ThumbsUp size={28} /> {q.votes}
              </span>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
