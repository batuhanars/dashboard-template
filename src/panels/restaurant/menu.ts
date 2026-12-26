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

export type MenuItemDraft = Omit<MenuItem, 'id' | 'available'>

/** Etikette görünen fiyat bu adıma yuvarlanır. */
export const PRICE_STEP = 5

/** Yüzdeyle değişen fiyat; en az bir adım kalır. */
export const adjustPrice = (price: number, percent: number): number =>
  Math.max(PRICE_STEP, Math.round((price * (1 + percent / 100)) / PRICE_STEP) * PRICE_STEP)
