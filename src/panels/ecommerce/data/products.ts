import type { Product, ProductCategory } from '../products'

const FIRST_SKU = 1001

/** [kimlik, kategori, fiyat, stok] */
const seeds: [string, ProductCategory, number, number][] = [
  ['headphones', 'audio', 2490, 64],
  ['keyboard', 'peripherals', 3150, 8],
  ['mouse', 'peripherals', 890, 112],
  ['monitor', 'computing', 8900, 14],
  ['webcam', 'peripherals', 1490, 0],
  ['speaker', 'audio', 1790, 37],
  ['charger', 'accessories', 649, 6],
  ['hub', 'accessories', 1190, 52],
  ['backpack', 'accessories', 1350, 29],
  ['lamp', 'accessories', 790, 41],
  ['microphone', 'audio', 2190, 18],
  ['ssd', 'computing', 2350, 73],
  ['stand', 'accessories', 720, 35],
  ['trackpad', 'peripherals', 1950, 4],
]
/** Satıştan kaldırılmış örnek ürün; siparişlerde de geçmez. */
const INACTIVE_ID = 'trackpad'

export const createProducts = (): Product[] =>
  seeds.map(([id, category, price, stock], i) => ({
    id,
    sku: `SKU-${FIRST_SKU + i}`,
    name: '',
    nameKey: `ecommerce.product.${id}`,
    category,
    price,
    stock,
    active: id !== INACTIVE_ID,
  }))

export const productPrices = Object.fromEntries(seeds.map(([id, , price]) => [id, price]))
