import { Button, Card, Flex, Result, Spin, Tag, Typography } from 'antd'
import { LogOut } from 'lucide-react'
import { lazy, Suspense, type ReactNode } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import type { Role } from './api/types'
import { useAuth } from './auth/context'
import { AppShell, PageTitle } from './components/AppShell'
import { teacherNav } from './components/navs'
import { JoinPage } from './pages/StudentPages'

// Тяжёлые страницы грузятся по требованию: студенту с телефона не нужен код панели преподавателя.
const Pulse = lazy(() => import('./pulse/Pulse'))
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })))
const StudentLecturePage = lazy(() =>
  import('./pages/StudentLecturePage').then((m) => ({ default: m.StudentLecturePage })),
)
const TeacherHome = lazy(() => import('./pages/TeacherHome').then((m) => ({ default: m.TeacherHome })))
const TeacherLecturePage = lazy(() =>
  import('./pages/TeacherLecturePage').then((m) => ({ default: m.TeacherLecturePage })),
)
const ReportPage = lazy(() => import('./pages/ReportPages').then((m) => ({ default: m.ReportPage })))
const CoursePage = lazy(() => import('./pages/ReportPages').then((m) => ({ default: m.CoursePage })))
const ScreenPage = lazy(() => import('./pages/ScreenPage').then((m) => ({ default: m.ScreenPage })))

function Loading() {
  return (
    <Flex justify="center" align="center" style={{ minHeight: '100dvh' }}>
      <Spin size="large" />
    </Flex>
  )
}

/** Пускает только пользователя нужной роли, остальных отправляет ко входу. */
function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <Loading />
  if (!user || user.role !== role) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?role=${role}&next=${next}`} replace />
  }
  return children
}

function Home() {
  const { user, ready } = useAuth()
  if (!ready) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'teacher') return <Navigate to="/teacher" replace />
  return <Navigate to="/pulse/journal" replace />
}

function ProfilePage() {
  const { user, ready, logout } = useAuth()
  if (!ready) return <Loading />
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'student') return <Navigate to="/pulse/profile" replace />
  return (
    <AppShell crumbs={[{ title: 'Профиль' }]} nav={teacherNav}>
      <PageTitle>Профиль</PageTitle>
      <Card>
        <Flex vertical gap={8}>
          <Typography.Text strong style={{ fontSize: 16 }}>
            {user.full_name}
          </Typography.Text>
          <Flex gap={6}>
            <Tag variant="filled">Преподаватель</Tag>
            {user.group_name && <Tag variant="filled">{user.group_name}</Tag>}
          </Flex>
        </Flex>
      </Card>
      <Button icon={<LogOut size={16} />} onClick={logout} block>
        Выйти
      </Button>
    </AppShell>
  )
}

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/pulse" element={<Navigate to="/pulse/journal" replace />} />
        <Route path="/pulse/journal/:day?/:period?" element={<Pulse />} />
        <Route path="/pulse/code" element={<Navigate to="/pulse/journal" replace />} />
        {['services', 'courses', 'profile', 'map', 'inbox'].map((page) => (
          <Route key={page} path={'/pulse/' + page} element={<Pulse />} />
        ))}
        <Route
          path="/pulse/discussion/:id"
          element={
            <RequireRole role="student">
              <StudentLecturePage />
            </RequireRole>
          }
        />
        <Route
          path="/pulse/teacher/:id"
          element={
            <RequireRole role="teacher">
              <TeacherLecturePage />
            </RequireRole>
          }
        />
        <Route
          path="/pulse/teacher/:id/report"
          element={
            <RequireRole role="teacher">
              <ReportPage />
            </RequireRole>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/help" element={<Navigate to="/pulse/services" replace />} />
        <Route
          path="/l/:code"
          element={
            <RequireRole role="student">
              <JoinPage />
            </RequireRole>
          }
        />
        <Route path="/screen/:code" element={<ScreenPage />} />

        <Route path="/join" element={<Navigate to="/pulse/journal" replace />} />
        <Route path="/student" element={<Navigate to="/pulse/journal" replace />} />
        <Route
          path="/student/lectures/:id"
          element={
            <RequireRole role="student">
              <StudentLecturePage />
            </RequireRole>
          }
        />

        <Route
          path="/teacher"
          element={
            <RequireRole role="teacher">
              <TeacherHome />
            </RequireRole>
          }
        />
        <Route path="/teacher/new" element={<Navigate to="/teacher" replace />} />
        <Route
          path="/teacher/courses"
          element={
            <RequireRole role="teacher">
              <CoursePage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/lectures/:id"
          element={
            <RequireRole role="teacher">
              <TeacherLecturePage />
            </RequireRole>
          }
        />
        <Route
          path="/teacher/lectures/:id/report"
          element={
            <RequireRole role="teacher">
              <ReportPage />
            </RequireRole>
          }
        />

        <Route
          path="*"
          element={<Result status="404" title="Страница не найдена" extra={<Link to="/">На главную</Link>} />}
        />
      </Routes>
    </Suspense>
  )
}
