import dayjs from 'dayjs'
import { createRandom, type Random } from '@/lib/mocks/random'
import {
  LOSS_REASONS,
  OPEN_STAGES,
  PRODUCTS,
  isOpenStage,
  type Company,
  type Deal,
  type DealStage,
  type NextStep,
  type OpenStage,
  type Product,
  type StepType,
} from '../deals'
import { salesReps } from './companies'

const SEED = 21
const PAST_DAYS = 420
const DEAL_COUNT = 340
const WIN_RATE = 0.42
const PLANNED_STEP_RATE = 0.85
const PRICE_STEP = 500
/** Sondaki şirketler yenidir: yalnızca son fırsatlarda görünürler. */
const NEW_COMPANIES = 8
const NEWCOMERS_FROM = 0.87

/** Ürünün en düşük ve en yüksek tutarı, TL */
const PRICES: Record<Product, [number, number]> = {
  license: [40_000, 180_000],
  setup: [20_000, 70_000],
  integration: [50_000, 160_000],
  support: [15_000, 60_000],
  consulting: [25_000, 110_000],
}
const STEP_OF_STAGE: Record<OpenStage, StepType[]> = {
  lead: ['call', 'email'],
  contact: ['meeting', 'call'],
  proposal: ['document', 'call'],
  negotiation: ['meeting', 'document'],
}
/** Satış süresinin ne kadarı geçince hangi aşamada olunur. */
const STAGE_STARTS: Record<OpenStage, number> = {
  lead: 0,
  contact: 0.22,
  proposal: 0.5,
  negotiation: 0.78,
}

function openStageAt(progress: number): OpenStage {
  return OPEN_STAGES.filter((stage) => progress >= STAGE_STARTS[stage]).at(-1) ?? 'lead'
}

function createDeal(index: number, companies: Company[], today: dayjs.Dayjs, random: Random): Deal {
  // Yeniler daha sık: satışlar yıl içinde yavaşça artar
  const age = Math.round(PAST_DAYS * (1 - (index + random.next()) / DEAL_COUNT) ** 1.12)
  const cycle = random.int(14, 65)
  const product = random.pick(PRODUCTS)
  const [min, max] = PRICES[product]
  const value = Math.round((min + random.next() ** 1.4 * (max - min)) / PRICE_STEP) * PRICE_STEP
  const isWon = random.next() < WIN_RATE
  const isRecent = index >= DEAL_COUNT * NEWCOMERS_FROM
  const company = random.pick(isRecent ? companies : companies.slice(0, -NEW_COMPANIES))
  const ownerId = random.pick(salesReps).id
  const lossReason = random.pick(LOSS_REASONS)
  const hasStep = random.next() < PLANNED_STEP_RATE
  const stepIn = random.int(-1, 10)
  const stepChoice = random.next()
  const slip = random.int(-3, 12)

  const day = (ago: number) => today.subtract(ago, 'day').format('YYYY-MM-DD')
  const isClosed = age >= cycle
  const stage: DealStage = isClosed ? (isWon ? 'won' : 'lost') : openStageAt(age / cycle)
  const nextStep: NextStep | null =
    isOpenStage(stage) && hasStep
      ? {
          type: STEP_OF_STAGE[stage][stepChoice < 0.6 ? 0 : 1] ?? 'call',
          date: day(-stepIn),
        }
      : null
  const closedAt = isClosed ? day(age - cycle) : null
  return {
    id: `deal-${index + 1}`,
    company,
    product,
    value,
    stage,
    ownerId,
    createdAt: day(age),
    stageSince:
      closedAt ?? day(age - Math.round(cycle * STAGE_STARTS[isOpenStage(stage) ? stage : 'lead'])),
    expectedClose: day(age - cycle - slip),
    closedAt,
    lossReason: stage === 'lost' ? lossReason : null,
    nextStep,
    note: '',
  }
}

/** Panoda sıra: açık fırsatlar beklenen kapanışa göre, kapananlar en yenisi başta. */
function compareDeals(a: Deal, b: Deal): number {
  if (a.closedAt && b.closedAt) return b.closedAt.localeCompare(a.closedAt)
  return a.expectedClose.localeCompare(b.expectedClose)
}

/** Yaklaşık on dört aylık satış geçmişi; tarihler sayfanın açıldığı güne göredir. */
export function createDeals(companies: Company[], now = new Date()): Deal[] {
  const random = createRandom(SEED)
  const today = dayjs(now).startOf('day')
  return Array.from({ length: DEAL_COUNT }, (_, i) => createDeal(i, companies, today, random)).sort(
    compareDeals,
  )
}
