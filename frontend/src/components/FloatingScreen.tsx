import { QRCodeSVG } from 'qrcode.react'
import { createPortal } from 'react-dom'
import type { LecturePublic, Question } from '../api/types'
import { joinPageHint, joinUrl } from '../lib/urls'

interface Props {
  win: Window
  lecture: LecturePublic
  top: Question[]
}

/** Компактный экран проектора: QR, код и — если включено — топ-3 вопросов. */
export function FloatingScreen({ win, lecture, top }: Props) {
  const showTop = lecture.show_top_on_screen && top.length > 0
  return createPortal(
    <div style={styles.root}>
      <div style={styles.qr}>
        <QRCodeSVG value={joinUrl(lecture.code)} size={132} level="M" marginSize={1} />
      </div>
      <div style={styles.code}>{lecture.code}</div>
      <div style={styles.hint}>{joinPageHint()}</div>
      {showTop && (
        <div style={styles.list}>
          {top.map((q, i) => (
            <div key={q.id} style={styles.q}>
              <span style={styles.rank}>{i + 1}</span>
              <span style={styles.text}>{q.text}</span>
              <span style={styles.votes}>{q.votes}</span>
            </div>
          ))}
        </div>
      )}
    </div>,
    win.document.body,
  )
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    minHeight: '100vh',
    boxSizing: 'border-box',
    padding: 12,
    background: '#141414',
    color: 'rgba(255,255,255,0.85)',
    fontFamily: "Onest, -apple-system, 'Segoe UI', Roboto, sans-serif",
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
  },
  qr: { background: '#fff', padding: 6, borderRadius: 10, lineHeight: 0 },
  code: { fontSize: 28, fontWeight: 600, letterSpacing: 4, fontVariantNumeric: 'tabular-nums' },
  hint: { fontSize: 11, color: 'rgba(255,255,255,0.45)' },
  list: { width: '100%', display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 },
  q: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 8,
    padding: 8,
    border: '1px solid #303030',
    borderRadius: 10,
    fontSize: 13,
    lineHeight: 1.3,
  },
  rank: {
    flexShrink: 0,
    width: 20,
    height: 20,
    borderRadius: '50%',
    background: '#1668dc',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 11,
    fontWeight: 600,
  },
  text: { flex: 1, overflowWrap: 'anywhere' },
  votes: { flexShrink: 0, color: 'rgba(255,255,255,0.45)', fontVariantNumeric: 'tabular-nums' },
}
