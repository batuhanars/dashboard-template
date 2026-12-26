import dayjs from 'dayjs'
import { toast } from 'vue-sonner'
import { formatCurrency } from '@/lib/format'
import type { Invoice, Payment } from '../invoices'
import { useFinanceStore } from '../store'

/** Faturanın durum değişiklikleri ve tahsilat; hepsi bildirimden geri alınabilir. */
export function useInvoiceActions() {
  const { t } = useI18n()
  const router = useRouter()
  const store = useFinanceStore()

  function run(message: string, values: Record<string, string>, change: () => void) {
    const previous = store.invoices
    change()
    toast.success(t(`finance.toast.${message}`, values), {
      action: { label: t('common.undo'), onClick: () => store.restoreInvoices(previous) },
    })
  }

  const issue = ({ no }: Invoice) =>
    run('issued', { no }, () => store.updateInvoice(no, { status: 'issued' }))
  const cancel = ({ no }: Invoice) =>
    run('cancelled', { no }, () => store.updateInvoice(no, { status: 'cancelled' }))
  const collect = ({ no }: Invoice, payment: Omit<Payment, 'id'>) =>
    run('collected', { amount: formatCurrency(payment.amount) }, () =>
      store.addPayment(no, payment),
    )
  const removePayment = ({ no, payments }: Invoice, id: string) =>
    run('paymentRemoved', {}, () =>
      store.updateInvoice(no, { payments: payments.filter((payment) => payment.id !== id) }),
    )

  function remove({ no }: Invoice) {
    run('removed', { no }, () => store.removeInvoice(no))
    router.push({ name: 'finance-invoices' })
  }

  /** Aynı müşteriye aynı kalemlerle bugünün tarihli taslağı. */
  function duplicate({ contactId, lines, discount, note, issueDate, dueDate }: Invoice) {
    const term = dayjs(dueDate).diff(issueDate, 'day')
    const no = store.addInvoice({
      contactId,
      lines,
      discount,
      note,
      issueDate: store.today,
      dueDate: dayjs(store.today).add(term, 'day').format('YYYY-MM-DD'),
    })
    toast.success(t('finance.toast.copied', { no }))
    router.push({ name: 'finance-invoice-edit', params: { no } })
  }

  return { issue, cancel, collect, removePayment, remove, duplicate }
}
