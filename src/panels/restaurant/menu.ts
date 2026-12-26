export const MENU_CATEGORIES = ['starter', 'main', 'pizza', 'dessert', 'drink'] as const
export type MenuCategory = (typeof MENU_CATEGORIES)[number]

export interface MenuItem {
  id: string
  name: string
  category: MenuCategory
  /** TL, KDV dahil */
  price: number
  /** Mutfakta hazırlanma süresi, dakika */
  prepMinutes: number
  /** Tükenen ürün siparişe eklenemez. */
  available: boolean
}
