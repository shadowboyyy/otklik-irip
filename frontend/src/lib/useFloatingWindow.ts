import { useCallback, useEffect, useState } from 'react'

// Document Picture-in-Picture есть только в Chrome и Edge, в стандартных типах DOM его пока нет.
interface DocumentPip {
  requestWindow(options: { width: number; height: number }): Promise<Window>
}
const pipApi = (window as unknown as { documentPictureInPicture?: DocumentPip }).documentPictureInPicture

export const floatingSupported = Boolean(pipApi)

/** Открывает окно поверх всех программ, в том числе поверх показа презентации. */
export function useFloatingWindow() {
  const [win, setWin] = useState<Window | null>(null)

  /** Возвращает false, если браузер не дал открыть окно (например, заблокировал всплывающие окна). */
  const open = useCallback(async (): Promise<boolean> => {
    if (!pipApi) return false
    let pip: Window
    try {
      pip = await pipApi.requestWindow({ width: 320, height: 460 })
    } catch {
      return false
    }
    // Переносим стили и шрифт Onest из основной страницы.
    for (const node of document.head.querySelectorAll('style, link[rel="stylesheet"]')) {
      pip.document.head.append(node.cloneNode(true))
    }
    pip.document.body.style.margin = '0'
    pip.addEventListener('pagehide', () => setWin(null))
    setWin(pip)
    return true
  }, [])

  useEffect(() => () => win?.close(), [win])

  return { win, open, close: () => win?.close() }
}
