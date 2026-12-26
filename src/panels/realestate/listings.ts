import { Building2, House, LandPlot, Store, type LucideIcon } from 'lucide-vue-next'
import type { Tone } from '@/lib/tones'

export const PURPOSES = ['sale', 'rent'] as const
export type Purpose = (typeof PURPOSES)[number]
export const KINDS = ['apartment', 'villa', 'office', 'land'] as const
export type Kind = (typeof KINDS)[number]
/** `closed`: satıldı ya da kiralandı */
export const LISTING_STATUSES = ['active', 'reserved', 'closed'] as const
export type ListingStatus = (typeof LISTING_STATUSES)[number]
export const FEATURES = [
  'balcony',
  'elevator',
  'parking',
  'pool',
  'garden',
  'seaView',
  'furnished',
  'security',
] as const
export type Feature = (typeof FEATURES)[number]

export interface Agent {
  id: string
  name: string
  phone: string
}

export interface ListingDraft {
  title: string
  purpose: Purpose
  kind: Kind
  district: string
  neighborhood: string
  price: number
  /** m² */
  area: number
  /** Oda sayısı; arsa ve iş yerinde 0 */
  rooms: number
  buildingAge: number
  features: Feature[]
  description: string
  owner: { name: string; phone: string }
  agentId: string
}

export interface Listing extends ListingDraft {
  id: string
  no: number
  status: ListingStatus
  listedAt: string
  /** Eskiden yeniye; ilki ilk fiyattır. */
  prices: readonly { price: number; at: string }[]
  closedAt: string | null
  closedPrice: number | null
}

export const kindIcon: Record<Kind, LucideIcon> = {
  apartment: Building2,
  villa: House,
  office: Store,
  land: LandPlot,
}

export const statusTone: Record<ListingStatus, Tone> = {
  active: 'success',
  reserved: 'warning',
  closed: 'neutral',
}

/** Oda sayısı ve bina yaşı yalnızca konutta sorulur. */
export const isHome = (kind: Kind): boolean => kind === 'apartment' || kind === 'villa'
export const roomsText = (rooms: number): string => `${rooms}+1`

const SALE_COMMISSION = 0.04

/** Satışta iki taraftan toplam %4, kiralamada bir aylık kira */
export const commissionOf = ({ purpose, closedPrice }: Listing): number =>
  Math.round((closedPrice ?? 0) * (purpose === 'sale' ? SALE_COMMISSION : 1))
