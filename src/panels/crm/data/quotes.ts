import dayjs from 'dayjs'
import { createRandom, type Random } from '@/lib/mocks/random'
import { PRODUCTS, type Deal } from '../deals'
import { VALID_DAYS, type Quote, type QuoteLine, type QuoteStatus } from '../quotes'

const SEED = 34
const FIRST_NO = 1001
/** Görüşülen fırsatların bir kısmında taslak hazırdır; kaybedilenlerin hepsine teklif gitmemiştir. */
const DRAFT_RATE = 0.4
const LOST_QUOTE_RATE = 0.6
const DISCOUNT_RATE = 0.2
/** Brüt tutar tam sayı kalsın diye 1 / 0,8 = 1,25 */
const DISCOUNT = 20
const QUANTITIES = [1, 1, 2, 5, 10]
const PRICE_STEP = 500
const EXTRA_SHARE = 0.3

function statusOf({ stage }: Deal, random: Random): QuoteStatus | null {
  const chance = random.next()
  if (stage === 'won') return 'accepted'
  if (stage === 'lost') return chance < LOST_QUOTE_RATE ? 'rejected' : null
  if (stage === 'proposal' || stage === 'negotiation') return 'sent'
  return stage === 'contact' && chance < DRAFT_RATE ? 'draft' : null
}

/** Satırların indirimli toplamı fırsatın tutarına eşittir. */
function createLines({ product, value }: Deal, discount: number, random: Random): QuoteLine[] {
  const gross = value / (1 - discount / 100)
  const quantity = random.pick(QUANTITIES)
  const extra =
    random.next() < 0.5 ? Math.round((gross * EXTRA_SHARE) / PRICE_STEP) * PRICE_STEP : 0
  const extraProduct = random.pick(PRODUCTS.filter((item) => item !== product))
  const line = (item: typeof product, count: number, total: number): QuoteLine => ({
    product: item,
    description: '',
    quantity: count,
    unitPrice: total / count,
  })
  return [line(product, quantity, gross - extra), ...(extra ? [line(extraProduct, 1, extra)] : [])]
}

/** Teklifin gittiği gün: teklif aşamasının başı ya da fırsatın ömrünün ortası. */
function sentDay({ stage, createdAt, stageSince, closedAt }: Deal): string {
  if (stage === 'proposal' || stage === 'contact') return stageSince
  const end = closedAt ?? stageSince
  return dayjs(createdAt)
    .add(Math.round(dayjs(end).diff(createdAt, 'day') * 0.6), 'day')
    .format('YYYY-MM-DD')
}

/** Fırsatlardan türetilen teklifler, yeniden eskiye. */
export function createQuotes(deals: readonly Deal[]): Quote[] {
  const random = createRandom(SEED)
  return deals
    .flatMap((deal) => {
      const status = statusOf(deal, random)
      const discount = random.next() < DISCOUNT_RATE ? DISCOUNT : 0
      const lines = createLines(deal, discount, random)
      if (!status) return []
      const day = sentDay(deal)
      return [
        {
          dealId: deal.id,
          status,
          createdAt: day,
          sentAt: status === 'draft' ? null : day,
          decidedAt: deal.closedAt,
          validUntil: dayjs(day).add(VALID_DAYS, 'day').format('YYYY-MM-DD'),
          lines,
          discount,
          note: '',
        },
      ]
    })
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((quote, i) => ({ no: `T-${FIRST_NO + i}`, ...quote }))
    .reverse()
}
