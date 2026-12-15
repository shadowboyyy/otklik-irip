import type { LucideIcon } from 'lucide-react'
import type { MouseEventHandler } from 'react'
import { Link } from 'react-router-dom'
import { tileGradients, type TileColor } from '../theme'
import './ServiceTile.css'

interface Props {
  title: string
  icon: LucideIcon
  color: TileColor
  to?: string
  onClick?: MouseEventHandler
}

/** Плитка сервиса с градиентом и большой полупрозрачной иконкой, как на главной «Пульса». */
export function ServiceTile({ title, icon: Icon, color, to, onClick }: Props) {
  const content = (
    <>
      <Icon className="tile__ghost" size={132} strokeWidth={1.25} aria-hidden />
      <Icon className="tile__icon" size={20} aria-hidden />
      <span className="tile__title">{title}</span>
    </>
  )
  const style = { backgroundImage: tileGradients[color] }
  if (to) {
    return (
      <Link to={to} className="tile" style={style}>
        {content}
      </Link>
    )
  }
  return (
    <button type="button" className="tile" style={style} onClick={onClick}>
      {content}
    </button>
  )
}

export function TileGrid({ children }: { children: React.ReactNode }) {
  return <div className="tile-grid">{children}</div>
}
