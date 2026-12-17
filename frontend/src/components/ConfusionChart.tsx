import { useState } from 'react'
import { Flex, Tag, Typography } from 'antd'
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
  const [selected, setSelected] = useState<number | null>(null)
  const width = 720
  const innerW = width - PAD.left - PAD.right
  const innerH = height - PAD.top - PAD.bottom
  const points = timeline.length ? timeline : [{ minute: 0, at: startedAt, count: 0 }]
  const first = points[0].minute
  const peak = points.reduce((a, b) => (b.count > a.count ? b : a))
  const focus = points.find((p) => p.minute === selected) ?? peak
  const topicAt = (time: string) =>
    topics.filter((t) => new Date(t.created_at).getTime() < new Date(time).getTime() + 60000).at(-1)?.title
  const max = Math.max(3, ...points.map((p) => p.count))
  const step = innerW / points.length
  const bar = Math.max(2, Math.min(18, step * 0.7))
  const start = new Date(startedAt).getTime()
  const minuteX = (minute: number) => PAD.left + (minute - first) * step + step / 2
  const ticks = Array.from(new Set([0, Math.ceil(max / 2), max]))
  const labelEvery = Math.max(1, Math.ceil(points.length / 8))

  return (
    <figure className="chart" aria-label="График «Непонятно» по минутам">
      <Flex gap={8} wrap align="center">
        <Tag color={peak.count ? 'volcano' : 'default'}>
          {peak.count ? 'Пик в ' + formatTime(peak.at) + ' · ' + peak.count + ' чел.' : 'Сигналов пока нет'}
        </Tag>
        <Typography.Text>
          {formatTime(focus.at)} · {focus.count} чел. {topicAt(focus.at)}
        </Typography.Text>
      </Flex>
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
          if (minute < first || minute >= first + points.length) return null
          const x = PAD.left + (minute - first) * step
          return (
            <g key={topic.id}>
              <line x1={x} x2={x} y1={PAD.top} y2={PAD.top + innerH} stroke="#3c89e8" strokeDasharray="3 3" />
              <title>{topic.title}</title>
            </g>
          )
        })}
        {points.map((p) => {
          const h = (p.count / max) * innerH
          return (
            <g key={p.minute} onClick={() => setSelected(p.minute)} style={{ cursor: 'pointer' }}>
              <rect
                x={minuteX(p.minute) - step / 2}
                width={step}
                y={PAD.top}
                height={innerH}
                fill={focus.minute === p.minute ? 'rgba(86,160,255,.13)' : 'transparent'}
              />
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
      {points.length > 1 && (
        <input
          type="range"
          aria-label="Минута лекции"
          min={first}
          max={points[points.length - 1].minute}
          value={focus.minute}
          onChange={(e) => setSelected(Number(e.target.value))}
          style={{ width: '100%', accentColor: '#4096ff' }}
        />
      )}
      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
        Столбик — сколько студентов нажали «Непонятно» за минуту. {topics.length ? 'Пунктир — начало темы.' : ''}{' '}
        {first > 0 && 'Показаны последние 240 минут.'}
      </Typography.Text>
    </figure>
  )
}
