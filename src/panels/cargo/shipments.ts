import {
  House,
  PackageCheck,
  PackageOpen,
  PackageX,
  Truck,
  Undo2,
  Warehouse,
  type LucideIcon,
} from 'lucide-vue-next'
import dayjs from 'dayjs'
import type { Tone } from '@/lib/tones'

export const SHIPMENT_STATUSES = [
  'accepted',
  'inTransit',
  'atBranch',
  'outForDelivery',
  'undelivered',
  'delivered',
  'returned',
] as const
export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number]

/** Sorunsuz bir gönderinin geçtiği adımlar */
const STEPS = ['accepted', 'inTransit', 'atBranch', 'outForDelivery', 'delivered'] as const
export type ShipmentStep = (typeof STEPS)[number]

export const SERVICES = ['standard', 'express'] as const
export type Service = (typeof SERVICES)[number]
export const PAYERS = ['sender', 'recipient'] as const
export type Payer = (typeof PAYERS)[number]
export const FAIL_REASONS = ['notHome', 'wrongAddress', 'refused'] as const
export type FailReason = (typeof FAIL_REASONS)[number]

export interface Party {
  name: string
  phone: string
}

export interface ShipmentEvent {
  status: ShipmentStatus
  at: string
  /** Yalnızca dağıtıma çıkarken */
  courierId?: string
  /** Yalnızca teslim edilemeyince */
  reason?: FailReason
}

export interface ShipmentDraft {
  sender: Party
  recipient: Party & { address: string }
  fromId: string
  toId: string
  service: Service
  payer: Payer
  /** kg */
  weight: number
}

export interface Shipment extends ShipmentDraft {
  /** On haneli takip numarası */
  no: string
  price: number
  promisedAt: string
  /** Eskiden yeniye; gönderinin durumu son harekettir. */
  events: readonly ShipmentEvent[]
}

export const statusTone: Record<ShipmentStatus, Tone> = {
  accepted: 'neutral',
  inTransit: 'info',
  atBranch: 'info',
  outForDelivery: 'warning',
  undelivered: 'danger',
  delivered: 'success',
  returned: 'neutral',
}

export const statusIcon: Record<ShipmentStatus, LucideIcon> = {
  accepted: PackageOpen,
  inTransit: Truck,
  atBranch: Warehouse,
  outForDelivery: House,
  undelivered: PackageX,
  delivered: PackageCheck,
  returned: Undo2,
}

/** 4820031700 → 4820 031 700 */
export const trackingText = (no: string): string =>
  no.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3')

export const statusOf = ({ events }: Shipment): ShipmentStatus =>
  events.at(-1)?.status ?? 'accepted'
export const acceptedAt = ({ events }: Shipment): string => events[0]?.at ?? ''
export const deliveredAt = ({ events }: Shipment): string | undefined =>
  events.find(({ status }) => status === 'delivered')?.at

/** Gönderiyi son dağıtıma çıkaran kurye */
export const courierIdOf = ({ events }: Shipment): string | undefined =>
  events.reduce<string | undefined>((last, { courierId }) => courierId ?? last, undefined)

export function isOpen(shipment: Shipment): boolean {
  const status = statusOf(shipment)
  return status !== 'delivered' && status !== 'returned'
}

/** Teslim sözü geçtiği hâlde alıcısına ulaşmadı. */
export const isLate = (shipment: Shipment, now: string): boolean =>
  isOpen(shipment) && shipment.promisedAt < now

/** Gönderici ve alıcı aynı şubedeyse yol adımları atlanır. */
export const stepsOf = ({ fromId, toId }: Shipment): readonly ShipmentStep[] =>
  fromId === toId ? STEPS.filter((step) => step !== 'inTransit' && step !== 'atBranch') : STEPS

/** Sıradaki adım. Teslim edilemeyen gönderi yeniden dağıtıma çıkar. */
export function nextStep(shipment: Shipment): ShipmentStep | undefined {
  const status = statusOf(shipment)
  if (status === 'undelivered') return 'outForDelivery'
  if (status === 'returned') return undefined
  const steps = stepsOf(shipment)
  return steps[steps.indexOf(status) + 1]
}

const BASE_PRICE = 70
const PRICE_PER_KG = 14
const INTERCITY_RATE = 1.25
const EXPRESS_RATE = 1.5

export function priceOf(
  { weight, service }: { weight: number; service: Service },
  sameCity: boolean,
) {
  const base = BASE_PRICE + weight * PRICE_PER_KG
  return Math.round(
    base * (sameCity ? 1 : INTERCITY_RATE) * (service === 'express' ? EXPRESS_RATE : 1),
  )
}

const PROMISE_DAYS: Record<Service, number> = { standard: 3, express: 1 }
/** Son dağıtım saati */
const PROMISE_HOUR = 20

export const promiseOf = (accepted: string, service: Service): string =>
  dayjs(accepted).startOf('day').add(PROMISE_DAYS[service], 'day').hour(PROMISE_HOUR).toISOString()
