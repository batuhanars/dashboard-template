import type { Locale } from '@/stores/ui'
import { bookingPanel } from './booking'
import { ecommercePanel } from './ecommerce'
import type { Panel } from './types'

/** Menüdeki sırayla. Bir paneli kaldırmak için buradaki satırını ve klasörünü silin. */
export const panels: Panel[] = [ecommercePanel, bookingPanel]

export function panelMessages(locale: Locale): Record<string, unknown> {
  return Object.assign({}, ...panels.map((panel) => panel.messages[locale]))
}
