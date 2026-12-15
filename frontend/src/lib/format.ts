import dayjs from 'dayjs'
import 'dayjs/locale/ru'

dayjs.locale('ru')

export const formatDateTime = (iso: string) => dayjs(iso).format('D MMMM, HH:mm')
export const formatTime = (iso: string) => dayjs(iso).format('HH:mm')
export const formatDate = (iso: string) => dayjs(iso).format('D MMMM YYYY')

/** «5 вопросов», «1 вопрос», «2 вопроса». */
export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

export const countLabel = (n: number, one: string, few: string, many: string) => `${n} ${plural(n, one, few, many)}`
