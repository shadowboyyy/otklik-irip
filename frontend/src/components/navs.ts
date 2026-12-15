import { BarChart3, BookMarked, CircleHelp, LayoutGrid, Plus, ScanQrCode, UserRound } from 'lucide-react'
import type { NavItem } from './AppShell'

type Nav = { left: NavItem[]; action?: NavItem; right: NavItem[] }

export const studentNav: Nav = {
  left: [
    { to: '/student', icon: BookMarked, label: 'Моя лекция', end: true },
    { to: '/', icon: LayoutGrid, label: 'Сервисы', end: true },
  ],
  action: { to: '/join', icon: ScanQrCode, label: 'Подключиться к лекции' },
  right: [
    { to: '/help', icon: CircleHelp, label: 'Как это работает' },
    { to: '/profile', icon: UserRound, label: 'Профиль' },
  ],
}

export const teacherNav: Nav = {
  left: [
    { to: '/teacher', icon: BookMarked, label: 'Мои лекции', end: true },
    { to: '/', icon: LayoutGrid, label: 'Сервисы', end: true },
  ],
  action: { to: '/teacher/new', icon: Plus, label: 'Новая лекция' },
  right: [
    { to: '/teacher/courses', icon: BarChart3, label: 'Сравнение лекций' },
    { to: '/profile', icon: UserRound, label: 'Профиль' },
  ],
}

export const lastLectureStore = {
  key: 'otklik.lastLecture',
  get(): number | null {
    const value = Number(localStorage.getItem(this.key))
    return Number.isFinite(value) && value > 0 ? value : null
  },
  set(id: number) {
    localStorage.setItem(this.key, String(id))
  },
}
