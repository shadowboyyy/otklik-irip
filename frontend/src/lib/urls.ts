/**
 * Ссылка для QR-кода. Строится от адреса, с которого открыт сам интерфейс:
 * так она верна и на ноутбуке, и на хостинге, без настройки сервера.
 */
export function joinUrl(code: string): string {
  return `${window.location.origin}/l/${code}`
}

/** Страница ввода кода для подсказки на проекторе, без протокола. */
export function joinPageHint(): string {
  return `${window.location.host}/join`
}
