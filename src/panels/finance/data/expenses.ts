import dayjs from 'dayjs'
import { createRandom } from '@/lib/mocks/random'
import type { Expense, ExpenseCategory } from '../expenses'

const SEED = 83
const MONTHS = 14
const PRICE_STEP = 50
/** Faturası gelmiş, günü yaklaşan ödemeler de listede görünür. */
const KNOWN_DAYS = 21
const UNPAID_DAYS = 4
const UNPAID_RATE = 0.4
/** Giderler yıl içinde yavaşça artar. */
const MONTHLY_GROWTH = 0.012

interface Plan {
  category: ExpenseCategory
  payee: string
  /** Ayın günü */
  day: number
  amount: number
  /** Aydan aya oynama payı */
  spread: number
}

// prettier-ignore
const PLANS: Plan[] = [
  { category: 'rent', payee: 'Merkez İş Hanı', day: 1, amount: 68_000, spread: 0 },
  { category: 'salary', payee: 'Personel', day: 5, amount: 292_000, spread: 0.04 },
  { category: 'software', payee: 'Bulut Sunucu Hizmeti', day: 8, amount: 21_500, spread: 0.15 },
  { category: 'utilities', payee: 'Elektrik ve Su', day: 11, amount: 9_800, spread: 0.3 },
  { category: 'software', payee: 'Tasarım Araçları', day: 14, amount: 7_400, spread: 0 },
  { category: 'marketing', payee: 'Reklam Ajansı', day: 17, amount: 32_000, spread: 0.5 },
  { category: 'office', payee: 'Kırtasiye ve Temizlik', day: 20, amount: 11_200, spread: 0.4 },
  { category: 'utilities', payee: 'İnternet ve Telefon', day: 22, amount: 4_600, spread: 0.05 },
  { category: 'travel', payee: 'Yol ve Konaklama', day: 24, amount: 18_500, spread: 0.7 },
  { category: 'tax', payee: 'SGK Primleri', day: 26, amount: 66_000, spread: 0.04 },
  { category: 'tax', payee: 'KDV Ödemesi', day: 28, amount: 48_000, spread: 0.25 },
]

/** Aylık düzenli giderler; son günlerdekilerin bir kısmı ve ileri tarihliler ödenmemiştir. */
export function createExpenses(now = new Date()): Expense[] {
  const random = createRandom(SEED)
  const today = dayjs(now).startOf('day')
  const limit = today.add(KNOWN_DAYS, 'day')
  const firstMonth = today.startOf('month').subtract(MONTHS - 1, 'month')

  return Array.from({ length: MONTHS + 1 }, (_, month) =>
    PLANS.map((plan, i): Expense & { due: dayjs.Dayjs } => {
      const factor = 1 + month * MONTHLY_GROWTH + (random.next() - 0.5) * plan.spread
      const isUnpaid = random.next() < UNPAID_RATE
      const due = firstMonth.add(month, 'month').date(plan.day)
      const isRecent = due.isAfter(today.subtract(UNPAID_DAYS, 'day'))
      const dueDate = due.format('YYYY-MM-DD')
      return {
        due,
        id: `expense-${month}-${i}`,
        category: plan.category,
        payee: plan.payee,
        dueDate,
        amount: Math.round((plan.amount * factor) / PRICE_STEP) * PRICE_STEP,
        paidAt: due.isAfter(today) || (isRecent && isUnpaid) ? null : dueDate,
      }
    }),
  )
    .flat()
    .filter(({ due }) => !due.isAfter(limit))
    .map(({ due: _due, ...expense }) => expense)
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
}
