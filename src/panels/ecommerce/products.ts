import type { Tone } from '@/lib/tones'

export const PRODUCT_CATEGORIES = ['audio', 'peripherals', 'computing', 'accessories'] as const
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]
export type StockLevel = 'enough' | 'low' | 'out'

export interface Product {
  id: string
  sku: string
  name: string
  /** Örnek ürünlerin çevrilebilir adı; verilirse `name` yerine gösterilir. */
  nameKey?: string
  category: ProductCategory
  /** KDV dahil, TL */
  price: number
  stock: number
  active: boolean
}

export type ProductDraft = Pick<Product, 'name' | 'category' | 'price' | 'stock' | 'active'>

const LOW_STOCK = 10

export const stockTone: Record<StockLevel, Tone> = { enough: 'info', low: 'warning', out: 'danger' }

export function stockLevel({ stock }: Product): StockLevel {
  if (stock === 0) return 'out'
  return stock <= LOW_STOCK ? 'low' : 'enough'
}

/** Satıştan kalkan ürün için stok uyarısı verilmez. */
export const needsRestock = (product: Product) => product.active && stockLevel(product) !== 'enough'
