import { foldText } from '@/lib/search'

// prettier-ignore
const FIRST_NAMES = [
  'Elif', 'Mert', 'Zeynep', 'Can', 'Selin', 'Emre', 'Derya', 'Kerem', 'Lara', 'Burak',
  'Ece', 'Onur', 'Melis', 'Tolga', 'Gizem', 'Kaan', 'İrem', 'Barış', 'Seda', 'Umut',
]
// prettier-ignore
const LAST_NAMES = [
  'Demir', 'Yıldız', 'Kaya', 'Öztürk', 'Aksoy', 'Koç', 'Doğan', 'Şahin', 'Arslan', 'Çelik',
  'Aydın', 'Polat', 'Erdem', 'Güneş', 'Kurt', 'Özkan', 'Tekin', 'Acar', 'Bulut', 'Kılıç',
]

const pad = (value: number) => String(value).padStart(2, '0')

/** Sıra numarasından örnek kişi; ilk 400 kişinin adı tekrarlanmaz. */
export function personAt(index: number) {
  const first = FIRST_NAMES[index % FIRST_NAMES.length] ?? ''
  // 7 ile adımlamak ad ve soyad çiftlerini dağıtır
  const last =
    LAST_NAMES[(index * 7 + Math.floor(index / FIRST_NAMES.length)) % LAST_NAMES.length] ?? ''
  return {
    name: `${first} ${last}`,
    email: `${foldText(first)}.${foldText(last)}@example.com`,
    phone: `+90 555 000 ${pad(Math.floor(index / 100))} ${pad(index % 100)}`,
  }
}
