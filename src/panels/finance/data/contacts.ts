import { personAt } from '@/lib/mocks/people'
import type { Contact, ContactKind } from '../contacts'

const FIRST_PERSON = 60

// prettier-ignore
const CUSTOMERS = [
  'Papatya Kozmetik', 'Akdeniz Zeytinyağı', 'Yıldız Mobilya', 'Kardelen Kolej', 'Rüzgâr Enerji',
  'Turkuaz Seramik', 'Anka Sigorta', 'Fidan Bahçe', 'Pınar Başı Tarım', 'Mercan Deniz Ürünleri',
  'Kutup Soğutma', 'Lale Organizasyon', 'Demirkapı Makine', 'Menekşe Ev Tekstili', 'Güneşli Yayıncılık',
  'Çınar Ambalaj', 'Efe Spor Malzemeleri', 'Nehir Danışmanlık', 'Safir Kuyumculuk', 'Toprak Yapı Market',
  'Uçurtma Kreş', 'Vadi Çiftliği', 'Beyaz Köşk Restoran', 'Ihlamur Eczanesi',
]

/** Giderlerin tedarikçileri; `data/expenses.ts` anahtarla bağlanır. */
export const SUPPLIERS = {
  landlord: 'Merkez İş Hanı',
  cloud: 'Kuzey Bulut Bilişim',
  power: 'Başak Elektrik',
  design: 'Piksel Yazılım',
  ads: 'Martı Reklam',
  office: 'Defne Kırtasiye',
  telecom: 'Yakamoz Telekom',
  travel: 'Göçmen Kuş Seyahat',
} as const
export type SupplierKey = keyof typeof SUPPLIERS

export const supplierId = (key: SupplierKey) => `supplier-${key}`

function createContact(id: string, kind: ContactKind, name: string, index: number): Contact {
  const { name: person, email, phone } = personAt(FIRST_PERSON + index)
  return { id, kind, name, person, email, phone }
}

export const createContacts = (): Contact[] => [
  ...CUSTOMERS.map((name, i) => createContact(`contact-${i + 1}`, 'customer', name, i)),
  ...(Object.keys(SUPPLIERS) as SupplierKey[]).map((key, i) =>
    createContact(supplierId(key), 'supplier', SUPPLIERS[key], CUSTOMERS.length + i),
  ),
]
