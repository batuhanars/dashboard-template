import type { Kind, Listing, Purpose } from './listings'

export interface RequestDraft {
  name: string
  phone: string
  purpose: Purpose
  kind: Kind
  /** Boşsa her ilçe olur. */
  districts: string[]
  maxPrice: number
  minArea: number
  minRooms: number
  note: string
}

export interface ClientRequest extends RequestDraft {
  id: string
  createdAt: string
  isOpen: boolean
}

export const CRITERIA = ['budget', 'district', 'area', 'rooms'] as const
export type Criterion = (typeof CRITERIA)[number]

export interface Match {
  listing: Listing
  /** 0–100 */
  score: number
  /** Karşılanmayan ölçütler */
  misses: Criterion[]
}

/** Pazarlık payı: bütçeyi bu kadar aşan ilan da önerilir. */
const PRICE_TOLERANCE = 1.1
const WEIGHTS: Record<Criterion, number> = { budget: 35, district: 30, area: 20, rooms: 15 }
const MIN_SCORE = 60

/** Talebe uyan yayındaki ilanlar, en uygunu önde. Tür ve amaç tutmuyorsa hiç önerilmez. */
export function matchesOf(request: ClientRequest, listings: readonly Listing[]): Match[] {
  return listings
    .filter(
      ({ status, purpose, kind, price }) =>
        status === 'active' &&
        purpose === request.purpose &&
        kind === request.kind &&
        price <= request.maxPrice * PRICE_TOLERANCE,
    )
    .map((listing) => {
      const isMet: Record<Criterion, boolean> = {
        budget: listing.price <= request.maxPrice,
        district: !request.districts.length || request.districts.includes(listing.district),
        area: listing.area >= request.minArea,
        rooms: listing.rooms >= request.minRooms,
      }
      const misses = CRITERIA.filter((criterion) => !isMet[criterion])
      return { listing, misses, score: 100 - misses.reduce((sum, key) => sum + WEIGHTS[key], 0) }
    })
    .filter(({ score }) => score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score || a.listing.price - b.listing.price)
}
