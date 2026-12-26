import dayjs from 'dayjs'
import { documentTotals, toCents, type DocumentLine } from '@/lib/documents'
import { createRandom, type Random } from '@/lib/mocks/random'
import type { Contact } from '../contacts'
import { PAYMENT_METHODS, SERVICES, type Invoice, type Payment, type Service } from '../invoices'

const SEED = 57
const PAST_DAYS = 430
const INVOICE_COUNT = 215
const FIRST_NO = 2001
const PRICE_STEP = 250
const TERMS = [15, 30, 30, 45]
const DISCOUNTS = [0, 0, 0, 0, 5, 10]
/** Son günlerde kesilenlerin bir kısmı henüz taslaktır. */
const DRAFT_DAYS = 4
const DRAFT_RATE = 0.6
const CANCEL_RATE = 0.03
/** Çoğu zamanında öder; bir kısmı parça parça, bir kısmı uzun süre gecikerek. */
const LATE_RATE = 0.12
const PARTIAL_RATE = 0.15

/** Birim fiyat aralığı ve en çok miktar */
const SERVICE_RANGES: Record<Service, [min: number, max: number, quantity: number]> = {
  development: [18_000, 75_000, 1],
  design: [9_000, 32_000, 1],
  maintenance: [4_000, 12_000, 3],
  hosting: [750, 2_500, 12],
  training: [6_000, 14_000, 3],
  consulting: [2_500, 5_000, 10],
}

function createLine(random: Random): DocumentLine<Service> {
  const product = random.pick(SERVICES)
  const [min, max, quantity] = SERVICE_RANGES[product]
  return {
    product,
    description: '',
    quantity: random.int(1, quantity),
    unitPrice: random.int(min / PRICE_STEP, max / PRICE_STEP) * PRICE_STEP,
  }
}

/** Bugüne kadar gelmiş ödemeler. */
function createPayments(id: string, total: number, dueDate: string, today: string, random: Random) {
  const isLate = random.next() < LATE_RATE
  const isPartial = random.next() < PARTIAL_RATE
  const delay = isLate ? random.int(20, 120) : random.int(-12, 6)
  const method = random.next() < 0.7 ? 'transfer' : random.pick(PAYMENT_METHODS)
  const nextDelay = random.int(10, 30)
  const half = Math.round(total / 2)
  const day = (days: number) => dayjs(dueDate).add(days, 'day').format('YYYY-MM-DD')

  const payments: Payment[] = isPartial
    ? [
        { id: `${id}-1`, date: day(delay), amount: half, method },
        { id: `${id}-2`, date: day(delay + nextDelay), amount: toCents(total - half), method },
      ]
    : [{ id: `${id}-1`, date: day(delay), amount: total, method }]
  return payments.filter(({ date }) => date <= today)
}

function createInvoice(index: number, contacts: readonly Contact[], today: string, random: Random) {
  const age = Math.round(PAST_DAYS * (1 - (index + random.next()) / INVOICE_COUNT) ** 1.08)
  const issueDate = dayjs(today).subtract(age, 'day').format('YYYY-MM-DD')
  const dueDate = dayjs(issueDate).add(random.pick(TERMS), 'day').format('YYYY-MM-DD')
  const contactId = random.pick(contacts).id
  const lines = Array.from({ length: random.int(1, 3) }, () => createLine(random))
  const discount = random.pick(DISCOUNTS)
  const isDraft = random.next() < DRAFT_RATE && age < DRAFT_DAYS
  const isCancelled = random.next() < CANCEL_RATE
  const { total } = documentTotals({ lines, discount })
  const payments = createPayments(`payment-${index}`, total, dueDate, today, random)

  const status: Invoice['status'] = isDraft ? 'draft' : isCancelled ? 'cancelled' : 'issued'
  return {
    contactId,
    status,
    issueDate,
    dueDate,
    lines,
    discount,
    note: '',
    // Ödeme faturadan önce gelmez
    payments:
      status === 'issued'
        ? payments.map((item) => ({ ...item, date: item.date < issueDate ? issueDate : item.date }))
        : [],
  }
}

/** Yaklaşık on dört aylık faturalar, yeniden eskiye. */
export function createInvoices(customers: readonly Contact[], now = new Date()): Invoice[] {
  const random = createRandom(SEED)
  const today = dayjs(now).format('YYYY-MM-DD')
  return Array.from({ length: INVOICE_COUNT }, (_, i) => createInvoice(i, customers, today, random))
    .sort((a, b) => a.issueDate.localeCompare(b.issueDate))
    .map((invoice, i) => ({ no: `F-${FIRST_NO + i}`, ...invoice }))
    .reverse()
}
