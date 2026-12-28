import type { ChartColor } from '@/lib/chart-colors'

export const BRANCHES = ['internal', 'cardiology', 'pediatrics', 'eye'] as const
export type Branch = (typeof BRANCHES)[number]

export interface Doctor {
  id: string
  name: string
  branch: Branch
  room: number
}

export const branchColor: Record<Branch, ChartColor> = {
  internal: 1,
  cardiology: 2,
  pediatrics: 3,
  eye: 4,
}

/** Muayeneye geliş nedenleri; branşa göre sunulur. */
export const COMPLAINTS = {
  internal: ['fatigue', 'fever', 'stomach', 'checkup'],
  cardiology: ['palpitation', 'chestPain', 'pressure', 'heartControl'],
  pediatrics: ['cough', 'childFever', 'growth', 'vaccine'],
  eye: ['blurry', 'redness', 'eyePressure', 'glasses'],
} as const satisfies Record<Branch, readonly string[]>
export type Complaint = (typeof COMPLAINTS)[Branch][number]
