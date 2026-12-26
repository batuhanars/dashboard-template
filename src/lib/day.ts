import dayjs from 'dayjs'

/** `YYYY-MM-DD` biçimindeki günlerle hesap */
const DATE_KEY = 'YYYY-MM-DD'

export const shiftDate = (date: string, days: number): string =>
  dayjs(date).add(days, 'day').format(DATE_KEY)
export const daysBetween = (from: string, to: string): number => dayjs(to).diff(from, 'day')
/** Haftanın pazartesisi */
export const weekOf = (date: string): string => shiftDate(date, -((dayjs(date).day() + 6) % 7))
