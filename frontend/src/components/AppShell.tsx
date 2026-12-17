import { Card, Typography } from 'antd'
import { Ellipsis, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { pulseNav } from './navs'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import './AppShell.css'

export interface Crumb {
  title: string
  to?: string
}

export interface NavItem {
  to: string
  icon: LucideIcon
  label: string
  end?: boolean
}

interface Props {
  crumbs: Crumb[]
  children: ReactNode
  nav?: { left: NavItem[]; action?: NavItem; right: NavItem[] }
  wide?: boolean
  extra?: ReactNode
}

/** Каркас страницы как в «Пульсе»: хлебные крошки сверху, нижняя панель с круглой кнопкой. */
export function AppShell({ crumbs, children, nav, wide, extra }: Props) {
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const params = new URLSearchParams(search)
  const day = params.get('day'),
    period = params.get('pair')
  const embedded = pathname.startsWith('/pulse/discussion/') || pathname.startsWith('/student/lectures/')
  const back =
    day && period ? '/pulse/journal/' + encodeURIComponent(day) + '/' + encodeURIComponent(period) : '/pulse/journal'
  if (embedded) {
    nav = pulseNav
    crumbs = [{ title: day && period ? 'К занятию' : 'Журнал', to: back }, { title: 'Отклик' }]
  }
  return (
    <div className={`shell ${embedded ? 'pulse-embedded' : ''} ${nav ? 'shell--with-nav' : ''}`}>
      <header className="shell__top">
        <div className={`shell__top-inner ${wide ? 'shell__top-inner--wide' : ''}`}>
          <nav className="shell__crumbs" aria-label="Навигация">
            <button
              type="button"
              className="shell__dots"
              onClick={() => (embedded ? navigate(back) : navigate(-1))}
              aria-label="Назад"
            >
              <Ellipsis size={14} />
            </button>
            {crumbs.map((crumb, index) => (
              <span key={`${crumb.title}-${index}`} className="shell__crumb">
                <span className="shell__slash">/</span>
                {crumb.to && index < crumbs.length - 1 ? (
                  <Link to={crumb.to}>{crumb.title}</Link>
                ) : (
                  <Typography.Text strong>{crumb.title}</Typography.Text>
                )}
              </span>
            ))}
          </nav>
          {extra}
        </div>
      </header>
      <main className={`shell__main ${wide ? 'shell__main--wide' : ''}`}>{children}</main>
      {nav && (
        <Card className="shell__bottom" styles={{ body: { padding: 0 } }}>
          <div className="shell__bottom-inner">
            {nav.left.map((item) => (
              <BottomLink key={item.to} item={item} />
            ))}
            {nav.action ? (
              <NavLink to={nav.action.to} className="shell__fab-slot" aria-label={nav.action.label}>
                <span className="shell__fab">
                  <nav.action.icon size={24} />
                </span>
              </NavLink>
            ) : (
              <span className="shell__fab-slot" />
            )}
            {nav.right.map((item) => (
              <BottomLink key={item.to} item={item} />
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

function BottomLink({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) => `shell__tab ${isActive ? 'shell__tab--active' : ''}`}
      aria-label={item.label}
      title={item.label}
    >
      <Icon size={24} />
    </NavLink>
  )
}

/** Заголовок раздела, как «Сервисы» и «Цифровой университет» в «Пульсе». */
export function PageTitle({ children, extra }: { children: ReactNode; extra?: ReactNode }) {
  return (
    <div className="page-title">
      <Typography.Text className="page-title__text">{children}</Typography.Text>
      {extra}
    </div>
  )
}

export function SectionDivider({ children }: { children: ReactNode }) {
  return (
    <div className="section-divider">
      <span className="section-divider__line" />
      <Typography.Text className="section-divider__text">{children}</Typography.Text>
      <span className="section-divider__line section-divider__line--grow" />
    </div>
  )
}
