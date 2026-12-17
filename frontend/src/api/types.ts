// Типы ответов API. Соответствуют backend/src/otklik/schemas.py.

export type Role = 'teacher' | 'student'
export type LectureStatus = 'live' | 'finished'
export type QuestionStatus = 'open' | 'answered' | 'hidden'

export interface User {
  id: number
  full_name: string
  role: Role
  group_name: string | null
}

export interface TokenOut {
  token: string
  user: User
}

export interface LecturePublic {
  id: number
  code: string
  title: string
  discipline: string
  groups: string[]
  teacher_name: string
  status: LectureStatus
  questions_enabled: boolean
  show_top_on_screen: boolean
  started_at: string
  ended_at: string | null
}

export interface LectureListItem extends LecturePublic {
  join_url: string
  questions_total: number
  signals_total: number
}

export interface Topic {
  id: number
  title: string
  created_at: string
}

export interface Question {
  answer: string | null
  faq_title: string | null
  helpful_count: number
  id: number
  text: string
  votes: number
  status: QuestionStatus
  created_at: string
}

export interface StudentQuestion extends Question {
  helpful: boolean
  mine: boolean
  voted: boolean
}

export interface TimelinePoint {
  minute: number
  at: string
  count: number
}

export interface Confusion {
  count: number
  online: number
  percent: number
  window_s: number
}

export interface TeacherSnapshot {
  lecture: LecturePublic
  join_url: string
  online: number
  confusion: Confusion
  timeline: TimelinePoint[]
  topics: Topic[]
  top: Question[]
  counts: { open: number; answered: number; hidden: number }
}

export interface StudentState {
  lecture: LecturePublic
  questions: StudentQuestion[]
  blocked: boolean
  signal_cooldown_s: number
  question_cooldown_s: number
  signal_wait_s: number
  question_wait_s: number
}

export interface StudentPush {
  lecture: LecturePublic
  questions: Question[]
}

export interface ScreenSnapshot {
  lecture: LecturePublic
  join_url: string
  top: Question[]
}

export interface VoteOut {
  question_id: number
  voted: boolean
  votes: number
}

export interface AbuseOut {
  question_id: number
  author: { full_name: string; group_name: string | null }
}

export interface LectureReport {
  lecture: LecturePublic
  duration_min: number
  peak_online: number
  participants: number
  signals_total: number
  timeline: TimelinePoint[]
  peaks: { minute: number; at: string; count: number; topic: string | null }[]
  topics: { title: string; started_at: string; signals: number; students: number; questions: number }[]
  unanswered: Question[]
  answered_by_end: number
  answered: Question[]
  hidden_count: number
  disclosures: number
}

export interface CourseRow {
  lecture_id: number
  title: string
  started_at: string
  peak_online: number
  students_confused: number
  confused_percent: number
  questions: number
  unanswered: number
  hardest_topic: string | null
}

export interface CourseOut {
  discipline: string
  lectures: CourseRow[]
}
