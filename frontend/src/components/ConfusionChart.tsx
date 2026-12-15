import { Typography } from 'antd'
import type { TimelinePoint, Topic } from '../api/types'
import { formatTime } from '../lib/format'

interface Props {
  timeline: TimelinePoint[]
  topics?: Topic[]
  startedAt: string
  height?: number
}

const PAD = { top: 12, right: 8, bottom: 22, left: 28 }

/**
 * Сколько студентов нажали «Непонятно» в каждую минуту лекции.
 * Вертикальные отметки — начала тем.
 */
export function ConfusionChart({ timeline, topics = [], startedAt, height = 180 }: Props) {
  const width = 720
  const innerW = width - PAD.left - PAD.right
  const innerH = height - PAD.top - PAD.bottom
  const points = timeline.length ? timeline : [{ minute: 0, at: startedAt, count: 0 }]
  const max = Math.max(3, ...points.map((p) => p.count))
  const step = innerW / points.length
  const bar = Math.max(2, Math.min(18, step * 0.7))
  const start = new Date(startedAt).getTime()
  const minuteX = (minute: number) => PAD.left + minute * step + step / 2
  const ticks = Array.from(new Set([0, Math.ceil(max / 2), max]))
  const labelEvery = Math.max(1, Math.ceil(points.length / 8))

  return (
    <figure className="chart" aria-label="График «Непонятно» по минутам">
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img">
        {ticks.map((t) => {
          const y = PAD.top + innerH - (t / max) * innerH
          return (
            <g key={t}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y} y2={y} stroke="#303030" strokeWidth={1} />
              <text x={PAD.left - 8} y={y + 4} textAnchor="end" fontSize={11} fill="rgba(255,255,255,0.45)">
                {t}
              </text>
            </g>
          )
        })}
        {topics.map((topic) => {
          const minute = (new Date(topic.created_at).getTime() - start) / 60000
          const x = PAD.left + Math.max(0, minute) * step
          return (
            <g key={topic.id}>
              <line x1={x} x2={x} y1={PAD.top} y2={PAD.top + innerH} stroke="#3c89e8" strokeDasharray="3 3" />
              <text x={x + 4} y={PAD.top + 10} fontSize={11} fill="#65a9f3">
                {topic.title.length > 22 ? `${topic.title.slice(0, 21)}…` : topic.title}
              </text>
            </g>
          )
        })}
        {points.map((p) => {
          const h = (p.count / max) * innerH
          return (
            <g key={p.minute}>
              <rect
                x={minuteX(p.minute) - bar / 2}
                y={PAD.top + innerH - h}
                width={bar}
                height={Math.max(h, p.count ? 2 : 0)}
                rx={Math.min(4, bar / 2)}
                fill={p.count >= max * 0.6 && p.count > 0 ? '#dc4446' : '#1668dc'}
              >
                <title>{`${formatTime(p.at)} — ${p.count} чел.`}</title>
              </rect>
              {p.minute % labelEvery === 0 && (
                <text
                  x={minuteX(p.minute)}
                  y={height - 6}
                  textAnchor="middle"
                  fontSize={11}
                  fill="rgba(255,255,255,0.45)"
                >
                  {formatTime(p.at)}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
        Столбик — сколько студентов нажали «Непонятно» за минуту. Пунктир — начало темы.
      </Typography.Text>
    </figure>
  )
}
