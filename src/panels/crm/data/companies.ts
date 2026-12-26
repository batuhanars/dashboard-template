import { personAt } from '@/lib/mocks/people'
import type { Company, SalesRep, Sector } from '../deals'

/** E-ticaret ve randevu panellerindeki kişilerle çakışmasın diye listenin ortasından alınır. */
const FIRST_CONTACT = 100

// prettier-ignore
const NAMES: [string, Sector][] = [
  ['Kuzey Rota Lojistik', 'logistics'], ['Mavi Koy Turizm', 'tourism'], ['Başak Gıda', 'food'],
  ['İpekyolu Tekstil', 'textile'], ['Temel Taş Yapı', 'construction'], ['Yaşam Pınarı Sağlık', 'health'],
  ['Köşebaşı Market', 'retail'], ['Dalga Yazılım', 'technology'], ['Pusula Nakliyat', 'logistics'],
  ['Zeytindalı Otelcilik', 'tourism'], ['Taze Sofra Gıda', 'food'], ['Dokuma Evi', 'textile'],
  ['Çelik Kolon İnşaat', 'construction'], ['Gülümse Diş Kliniği', 'health'], ['Renkli Vitrin', 'retail'],
  ['Bulut Köprü Bilişim', 'technology'], ['Dört Yön Kargo', 'logistics'], ['Yayla Evleri', 'tourism'],
  ['Değirmen Unlu Mamuller', 'food'], ['Pamuk Tarlası Konfeksiyon', 'textile'],
  ['Yeni Çatı Mimarlık', 'construction'], ['Adım Fizik Tedavi', 'health'], ['Kitap Durağı', 'retail'],
  ['Kıvılcım Elektronik', 'technology'], ['Liman Depoculuk', 'logistics'], ['Sakin Koy Marina', 'tourism'],
  ['Bağ Evi Şarküteri', 'food'], ['Nakış Atölyesi', 'textile'], ['Üç Köprü Mühendislik', 'construction'],
  ['Göz Nuru Optik', 'health'], ['Oyuncak Dünyam', 'retail'], ['Veri Limanı', 'technology'],
  ['Hızlı Tekerlek Filo', 'logistics'], ['Gezgin Rota Seyahat', 'tourism'], ['Kahve Molası', 'food'],
  ['Düğme İplik', 'textile'],
]

export const createCompanies = (): Company[] =>
  NAMES.map(([name, sector], i) => ({
    id: `company-${i + 1}`,
    name,
    sector,
    contact: personAt(FIRST_CONTACT + i),
  }))

export const salesReps: SalesRep[] = [
  { id: 'defne', name: 'Defne Aral' },
  { id: 'kemal', name: 'Kemal Uçar' },
  { id: 'nil', name: 'Nil Sönmez' },
  { id: 'ozan', name: 'Ozan Bilgin' },
]

/** Ekibin aylık satış hedefi, TL */
export const MONTHLY_TARGET = 900_000
