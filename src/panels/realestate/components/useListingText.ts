import { formatCurrency, formatNumber } from '@/lib/format'
import { isHome, roomsText, type Kind, type Purpose } from '../listings'

/** İlan bilgilerinin seçili dildeki yazımı. */
export function useListingText() {
  const { t } = useI18n()

  /** Kirada "/ ay" eklenir. */
  const priceText = (price: number, purpose: Purpose) =>
    purpose === 'rent'
      ? t('realestate.perMonth', { price: formatCurrency(price) })
      : formatCurrency(price)

  function specText({ kind, rooms, area }: { kind: Kind; rooms: number; area: number }): string {
    const size = t('realestate.squareMeters', { count: formatNumber(area) })
    const parts = [t(`realestate.kind.${kind}`), ...(isHome(kind) ? [roomsText(rooms)] : []), size]
    return parts.join(' · ')
  }

  return { priceText, specText }
}
