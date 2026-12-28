import type { Locale } from '@/stores/ui'
import { analyticsPanel } from './analytics'
import { bookingPanel } from './booking'
import { cargoPanel } from './cargo'
import { contentPanel } from './content'
import { crmPanel } from './crm'
import { ecommercePanel } from './ecommerce'
import { educationPanel } from './education'
import { financePanel } from './finance'
import { healthPanel } from './health'
import { projectsPanel } from './projects'
import { realEstatePanel } from './realestate'
import { restaurantPanel } from './restaurant'
import type { Panel } from './types'

/** Menüdeki sırayla. Bir paneli kaldırmak için buradaki satırını ve klasörünü silin. */
export const panels: Panel[] = [
  contentPanel,
  ecommercePanel,
  bookingPanel,
  healthPanel,
  crmPanel,
  financePanel,
  educationPanel,
  restaurantPanel,
  cargoPanel,
  realEstatePanel,
  projectsPanel,
  analyticsPanel,
]

export function panelMessages(locale: Locale): Record<string, unknown> {
  return Object.assign({}, ...panels.map((panel) => panel.messages[locale]))
}
