import { Card, Flex, Tag, Typography } from 'antd'
import { CalendarClock, GraduationCap, UserRound } from 'lucide-react'
import type { LecturePublic } from '../api/types'
import { formatDateTime, formatTime } from '../lib/format'

/** Карточка «Информация о занятии» — по образцу страницы занятия в «Пульсе». */
export function LectureInfo({ lecture, extra }: { lecture: LecturePublic; extra?: React.ReactNode }) {
  const live = lecture.status === 'live'
  return (
    <Card>
      <Flex vertical gap={12}>
        <Flex justify="space-between" align="flex-start" gap={12}>
          <Flex vertical gap={2} style={{ minWidth: 0 }}>
            <Typography.Text type="secondary">{lecture.discipline}</Typography.Text>
            <Typography.Text strong style={{ fontSize: 16 }}>
              {lecture.title}
            </Typography.Text>
          </Flex>
          <Flex gap={6} style={{ flexShrink: 0 }}>
            <Tag variant="solid" color="#1668dc" style={{ borderRadius: 26, fontWeight: 500, marginInlineEnd: 0 }}>
              ЛК
            </Tag>
            {live ? (
              <Tag color="success" style={{ marginInlineEnd: 0 }}>
                идёт
              </Tag>
            ) : (
              <Tag style={{ marginInlineEnd: 0 }}>завершена</Tag>
            )}
          </Flex>
        </Flex>
        <Flex vertical gap={6}>
          <Flex gap={8} align="center">
            <UserRound size={14} color="rgba(255,255,255,0.45)" />
            <Typography.Text>{lecture.teacher_name}</Typography.Text>
          </Flex>
          <Flex gap={8} align="center">
            <CalendarClock size={14} color="rgba(255,255,255,0.45)" />
            <Typography.Text>
              {formatDateTime(lecture.started_at)}
              {lecture.ended_at ? ` – ${formatTime(lecture.ended_at)}` : ''}
            </Typography.Text>
          </Flex>
          {lecture.groups.length > 0 && (
            <Flex gap={8} align="center" wrap>
              <GraduationCap size={14} color="rgba(255,255,255,0.45)" />
              {lecture.groups.map((g) => (
                <Tag key={g} variant="filled" style={{ marginInlineEnd: 0, color: '#65a9f3' }}>
                  {g}
                </Tag>
              ))}
            </Flex>
          )}
        </Flex>
        {extra}
      </Flex>
    </Card>
  )
}
