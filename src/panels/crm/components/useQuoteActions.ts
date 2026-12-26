import dayjs from 'dayjs'
import { toast } from 'vue-sonner'
import { VALID_DAYS, type Quote } from '../quotes'
import { useCrmStore } from '../store'

/** Teklifin durum değişiklikleri. Bağlı fırsatla birlikte, bildirimden geri alınabilir. */
export function useQuoteActions() {
  const { t } = useI18n()
  const router = useRouter()
  const store = useCrmStore()

  function run(quote: Quote, message: string, change: () => void) {
    const [quotes, deal] = [store.quotes, store.find(quote.dealId)]
    change()
    toast.success(t(`crm.toast.${message}`, { no: quote.no }), {
      action: { label: t('common.undo'), onClick: () => store.restoreQuote(quotes, deal) },
    })
  }

  function send(quote: Quote) {
    // Süresi geçmiş belge gönderilmez; tarihi kullanıcı belirler
    if (quote.validUntil < store.today) {
      toast.error(t('crm.toast.quoteOutdated'))
      return
    }
    run(quote, 'quoteSent', () => store.sendQuote(quote.no))
  }
  const accept = (quote: Quote) => run(quote, 'quoteAccepted', () => store.acceptQuote(quote.no))
  const reject = (quote: Quote) => run(quote, 'quoteRejected', () => store.rejectQuote(quote.no))

  function remove(quote: Quote) {
    run(quote, 'quoteRemoved', () => store.removeQuote(quote.no))
    router.push({ name: 'crm-quotes' })
  }

  /** Gönderilmiş teklif değiştirilmez; kopyası yeni numarayla düzenlenir. */
  function duplicate({ dealId, lines, discount, note }: Quote) {
    const validUntil = dayjs(store.today).add(VALID_DAYS, 'day').format('YYYY-MM-DD')
    const no = store.addQuote({ dealId, lines, discount, note, validUntil })
    toast.success(t('crm.toast.quoteCopied', { no }))
    router.push({ name: 'crm-quote-edit', params: { no } })
  }

  return { send, accept, reject, remove, duplicate }
}
