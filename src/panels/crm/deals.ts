import type { Component } from 'vue'
import { FileText, Mail, Phone, Users } from 'lucide-vue-next'
import type { Tone } from '@/lib/tones'

export const OPEN_STAGES = ['lead', 'contact', 'proposal', 'negotiation'] as const
export type OpenStage = (typeof OPEN_STAGES)[number]
export type DealStage = OpenStage | 'won' | 'lost'
/** Panodaki sütunlar; kaybedilenler panoda yer almaz. */
export const BOARD_STAGES = [...OPEN_STAGES, 'won'] as const
export type BoardStage = (typeof BOARD_STAGES)[number]

export const PRODUCTS = ['license', 'setup', 'integration', 'support', 'consulting'] as const
export type Product = (typeof PRODUCTS)[number]

export const STEP_TYPES = ['call', 'meeting', 'email', 'document'] as const
export type StepType = (typeof STEP_TYPES)[number]

export const LOSS_REASONS = ['price', 'competitor', 'timing', 'noResponse', 'noFit'] as const
export type LossReason = (typeof LOSS_REASONS)[number]

/** Sektörün adı `crm.sector.<sector>` metninden gelir. */
export const SECTORS = [
  'logistics',
  'tourism',
  'food',
  'textile',
  'construction',
  'health',
  'retail',
  'technology',
] as const
export type Sector = (typeof SECTORS)[number]

export interface Company {
  id: string
  name: string
  sector: Sector
  contact: { name: string; email: string; phone: string }
}

export interface SalesRep {
  id: string
  name: string
}

export interface NextStep {
  type: StepType
  /** YYYY-MM-DD */
  date: string
}

/** Bütün tarihler `YYYY-MM-DD`. */
export interface Deal {
  id: string
  company: Company
  product: Product
  /** KDV hariç, TL */
  value: number
  stage: DealStage
  ownerId: string
  createdAt: string
  /** Bu aşamaya geldiği gün */
  stageSince: string
  expectedClose: string
  /** Kazanıldığı ya da kaybedildiği gün; açık fırsatta null */
  closedAt: string | null
  lossReason: LossReason | null
  nextStep: NextStep | null
  note: string
}

export interface DealDraft extends Pick<
  Deal,
  'product' | 'value' | 'stage' | 'ownerId' | 'expectedClose' | 'lossReason' | 'nextStep' | 'note'
> {
  companyId: string
}

/** Aşamanın satışa dönme olasılığı; beklenen gelir bununla hesaplanır. */
export const STAGE_CHANCE: Record<OpenStage, number> = {
  lead: 0.1,
  contact: 0.3,
  proposal: 0.5,
  negotiation: 0.75,
}

export const stageDotClass: Record<BoardStage, string> = {
  lead: 'bg-chart-muted',
  contact: 'bg-chart-1',
  proposal: 'bg-chart-5',
  negotiation: 'bg-chart-warning',
  won: 'bg-chart-success',
}

export const stageTone: Record<DealStage, Tone> = {
  lead: 'neutral',
  contact: 'info',
  proposal: 'info',
  negotiation: 'warning',
  won: 'success',
  lost: 'danger',
}

export const stepIcon: Record<StepType, Component> = {
  call: Phone,
  meeting: Users,
  email: Mail,
  document: FileText,
}

export const isOpenStage = (stage: DealStage): stage is OpenStage =>
  stage !== 'won' && stage !== 'lost'
export const isOpenDeal = ({ stage }: Deal) => isOpenStage(stage)

export const expectedValue = ({ stage, value }: Deal) =>
  isOpenStage(stage) ? value * STAGE_CHANCE[stage] : 0

/** Aşama değişikliğinin getirdiği alanlar: kapanan fırsatın adımı kalmaz, açılanın kapanışı silinir. */
export function stageChanges(
  deal: Deal,
  stage: DealStage,
  today: string,
  lossReason: LossReason | null = null,
): Partial<Deal> {
  if (deal.stage === stage) return stage === 'lost' ? { lossReason } : {}
  const open = isOpenStage(stage)
  return {
    stage,
    stageSince: today,
    closedAt: open ? null : today,
    lossReason: stage === 'lost' ? lossReason : null,
    nextStep: open ? deal.nextStep : null,
  }
}
