import { personAt } from '@/lib/mocks/people'
import type { Contact } from '../invoices'

const FIRST_PERSON = 60

// prettier-ignore
const NAMES = [
  'Papatya Kozmetik', 'Akdeniz Zeytinyağı', 'Yıldız Mobilya', 'Kardelen Kolej', 'Rüzgâr Enerji',
  'Turkuaz Seramik', 'Anka Sigorta', 'Fidan Bahçe', 'Pınar Başı Tarım', 'Mercan Deniz Ürünleri',
  'Kutup Soğutma', 'Lale Organizasyon', 'Demirkapı Makine', 'Menekşe Ev Tekstili', 'Güneşli Yayıncılık',
  'Çınar Ambalaj', 'Efe Spor Malzemeleri', 'Nehir Danışmanlık', 'Safir Kuyumculuk', 'Toprak Yapı Market',
  'Uçurtma Kreş', 'Vadi Çiftliği', 'Beyaz Köşk Restoran', 'Ihlamur Eczanesi',
]

export const createContacts = (): Contact[] =>
  NAMES.map((name, i) => {
    const person = personAt(FIRST_PERSON + i)
    return {
      id: `contact-${i + 1}`,
      name,
      person: person.name,
      email: person.email,
      phone: person.phone,
    }
  })
