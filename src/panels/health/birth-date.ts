import dayjs from 'dayjs'
import { ageOf } from './patients'

const PATTERN = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/
const MAX_AGE = 120

/**
 * Elle yazılan doğum tarihi: `5.3.1984` → `1984-03-05`. Takvimde yıllarca geri gitmek yerine
 * yazmak daha hızlıdır. Olmayan ya da gelecekteki günde null döner.
 */
export function parseBirthDate(text: string, today: string): string | null {
  const [, day = '', month = '', year = ''] = PATTERN.exec(text.trim()) ?? []
  if (!year) return null
  const key = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  // 31 Şubat gibi günler sonraki aya kayar; geri yazınca tutmaz
  const isReal = dayjs(key).format('YYYY-MM-DD') === key
  return isReal && key <= today && ageOf(key, today) <= MAX_AGE ? key : null
}
