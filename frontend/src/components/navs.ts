import { Map as MapIcon, Activity, BarChart3, BookMarked, LayoutGrid, UserRound } from 'lucide-react'
import type { NavItem } from './AppShell'

type Nav = { left: NavItem[]; action?: NavItem; right: NavItem[] }

export const teacherNav: Nav = {
  left: [{ to: '/teacher/courses', icon: BarChart3, label: 'Сравнение лекций' }],
  action: { to: '/teacher', icon: BookMarked, label: 'Мои лекции' },
  right: [{ to: '/profile', icon: UserRound, label: 'Профиль' }],
}

export const pulseNav: Nav = {
  left: [
    { to: '/pulse/journal', icon: BookMarked, label: 'Журнал' },
    { to: '/pulse/services', icon: LayoutGrid, label: 'Сервисы' },
  ],
  action: { to: '/pulse/inbox', icon: Activity, label: 'Отклик' },
  right: [
    { to: '/pulse/map', icon: MapIcon, label: 'Аудитории' },
    { to: '/pulse/profile', icon: UserRound, label: 'Профиль' },
  ],
}
