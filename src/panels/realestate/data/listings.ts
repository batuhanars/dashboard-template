import dayjs from 'dayjs'
import { personAt } from '@/lib/mocks/people'
import { createRandom, type Random } from '@/lib/mocks/random'
import {
  FEATURES,
  isHome,
  roomsText,
  type Agent,
  type Feature,
  type Kind,
  type Listing,
  type Purpose,
} from '../listings'

const SEED = 41
const OPEN_COUNT = 38
const CLOSED_COUNT = 118
const FIRST_NO = 2100
const FIRST_AGENT = 340
const YEAR_DAYS = 365

/** İlçe, mahalleleri ve satılık m² fiyatı */
const DISTRICTS: Record<string, { neighborhoods: string[]; price: number }> = {
  Karşıyaka: { neighborhoods: ['Bostanlı', 'Mavişehir', 'Alaybey'], price: 64_000 },
  Bornova: { neighborhoods: ['Kazımdirik', 'Evka 3', 'Erzene'], price: 48_000 },
  Konak: { neighborhoods: ['Alsancak', 'Göztepe', 'Güzelyalı'], price: 58_000 },
  Bayraklı: { neighborhoods: ['Adalet', 'Mansuroğlu', 'Manavkuyu'], price: 55_000 },
  Buca: { neighborhoods: ['Şirinyer', 'Kozağaç', 'Tınaztepe'], price: 38_000 },
  Urla: { neighborhoods: ['İskele', 'Kalabak', 'Zeytinalanı'], price: 72_000 },
  Çeşme: { neighborhoods: ['Alaçatı', 'Ilıca', 'Dalyan'], price: 88_000 },
}
export const districtNames = Object.keys(DISTRICTS)

/** m² fiyatının türe göre çarpanı ve m² aralığı */
const KIND_SPECS: Record<Kind, { rate: number; area: [number, number]; label: string }> = {
  apartment: { rate: 1, area: [62, 165], label: 'Daire' },
  villa: { rate: 1.25, area: [170, 340], label: 'Villa' },
  office: { rate: 0.9, area: [45, 180], label: 'Ofis' },
  land: { rate: 0.14, area: [350, 1600], label: 'Arsa' },
}
/** Yıllık kira, satış değerinin bu kadarda biri */
const RENT_YEARS = 19
const SEASIDE = ['Karşıyaka', 'Konak', 'Urla', 'Çeşme']

export const createAgents = (): Agent[] =>
  Array.from({ length: 5 }, (_, i) => {
    const { name, phone } = personAt(FIRST_AGENT + i)
    return { id: `agent-${i + 1}`, name, phone }
  })

function pickKind(purpose: Purpose, random: Random): Kind {
  const roll = random.next()
  if (roll < 0.66) return 'apartment'
  if (roll < 0.8) return 'villa'
  return roll < 0.91 || purpose === 'rent' ? 'office' : 'land'
}

const roundTo = (value: number, step: number) => Math.round(value / step) * step

function pickFeatures(kind: Kind, district: string, random: Random): Feature[] {
  if (kind === 'land') return SEASIDE.includes(district) && random.next() < 0.4 ? ['seaView'] : []
  const allowed: Record<Feature, boolean> = {
    balcony: kind === 'apartment',
    elevator: kind !== 'villa',
    parking: true,
    pool: kind === 'villa',
    garden: kind === 'villa',
    seaView: SEASIDE.includes(district),
    furnished: true,
    security: true,
  }
  return FEATURES.filter((feature) => allowed[feature] && random.next() < 0.5)
}

function describe(neighborhood: string, area: number, kind: Kind): string {
  const place = `${neighborhood} merkezine ve toplu taşımaya yakın.`
  if (kind === 'land') return `${area} m² parsel, yola cepheli. ${place}`
  return `${place} Bakımlı ve hemen teslim edilebilir. Yer görmek için danışmanımızı arayın.`
}

function createListing(index: number, agents: readonly Agent[], random: Random): Listing {
  // Saat başı: aynı saatteki kayıtların sırası her açılışta aynı kalır
  const now = dayjs().startOf('hour')
  const isClosed = index < CLOSED_COUNT
  const purpose: Purpose = random.next() < 0.58 ? 'sale' : 'rent'
  const kind = pickKind(purpose, random)
  const spec = KIND_SPECS[kind]
  const district = random.pick(districtNames)
  const { neighborhoods, price: unit } = DISTRICTS[district] ?? { neighborhoods: [''], price: 0 }
  const neighborhood = random.pick(neighborhoods)
  const area = roundTo(random.int(...spec.area), 5)
  const value = area * unit * spec.rate * (0.85 + random.next() * 0.35)
  const price = purpose === 'sale' ? roundTo(value, 50_000) : roundTo(value / RENT_YEARS / 12, 500)
  const rooms = isHome(kind) ? Math.min(5, Math.max(1, Math.round(area / 42))) : 0
  const closedAgo = random.int(1, YEAR_DAYS)
  const listedAgo = isClosed ? closedAgo + random.int(12, 95) : random.int(1, 110)
  const listedAt = now.subtract(listedAgo, 'day').hour(random.int(9, 17)).toISOString()
  // Bir ayı geçen ilanların bir kısmı fiyat düşürür
  const firstPrice = listedAgo > 30 && random.next() < 0.45 ? price * 1.06 : price
  const step = purpose === 'sale' ? 50_000 : 500
  const owner = personAt(random.int(200, 330))
  const type = `${isHome(kind) ? `${roomsText(rooms)} ` : ''}${spec.label}`
  return {
    id: `listing-${index + 1}`,
    no: FIRST_NO + index,
    title: `${neighborhood} ${purpose === 'sale' ? 'Satılık' : 'Kiralık'} ${type}`,
    purpose,
    kind,
    district,
    neighborhood,
    price,
    area,
    rooms,
    buildingAge: kind === 'land' ? 0 : random.int(0, 28),
    features: pickFeatures(kind, district, random),
    description: describe(neighborhood, area, kind),
    owner: { name: owner.name, phone: owner.phone },
    agentId: random.pick(agents).id,
    status: isClosed ? 'closed' : random.next() < 0.13 ? 'reserved' : 'active',
    listedAt,
    prices:
      firstPrice === price
        ? [{ price, at: listedAt }]
        : [
            { price: roundTo(firstPrice, step), at: listedAt },
            {
              price,
              at: dayjs(listedAt)
                .add(Math.floor(listedAgo / 2), 'day')
                .toISOString(),
            },
          ],
    closedAt: isClosed
      ? now.subtract(closedAgo, 'day').hour(random.int(10, 17)).toISOString()
      : null,
    closedPrice: isClosed ? roundTo(price * (0.94 + random.next() * 0.06), step) : null,
  }
}

/** Yeniden eskiye; kapananlar son bir yıla yayılır. */
export function createListings(agents: readonly Agent[]): Listing[] {
  const random = createRandom(SEED)
  return Array.from({ length: CLOSED_COUNT + OPEN_COUNT }, (_, i) =>
    createListing(i, agents, random),
  ).sort((a, b) => b.listedAt.localeCompare(a.listedAt))
}
