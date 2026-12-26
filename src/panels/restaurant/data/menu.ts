import type { MenuCategory, MenuItem } from '../menu'
import type { Table } from '../orders'

type Row = [name: string, price: number, prepMinutes: number, isSoldOut?: boolean]

const MENU: Record<MenuCategory, Row[]> = {
  starter: [
    ['Mercimek Çorbası', 140, 4],
    ['Humus', 170, 4],
    ['Çıtır Kalamar', 290, 9],
    ['Mevsim Salata', 190, 6],
  ],
  main: [
    ['Izgara Köfte', 420, 14],
    ['Adana Kebap', 460, 15],
    ['Tavuk Şiş', 380, 14],
    ['Kuzu Pirzola', 720, 18],
    ['Mantı', 340, 12],
    ['Izgara Levrek', 640, 17, true],
  ],
  pizza: [
    ['Margarita', 340, 11],
    ['Karışık Pizza', 410, 12],
    ['Dört Peynirli', 430, 12],
  ],
  dessert: [
    ['Künefe', 240, 10],
    ['Fırın Sütlaç', 170, 3],
    ['San Sebastian', 260, 3],
  ],
  drink: [
    ['Ayran', 60, 1],
    ['Ev Limonatası', 120, 2],
    ['Kola', 80, 1],
    ['Su', 30, 1],
    ['Türk Kahvesi', 90, 4],
  ],
}

export const createMenu = (): MenuItem[] =>
  (Object.entries(MENU) as [MenuCategory, Row[]][]).flatMap(([category, rows]) =>
    rows.map(([name, price, prepMinutes, isSoldOut = false], i) => ({
      id: `${category}-${i + 1}`,
      name,
      category,
      price,
      prepMinutes,
      available: !isSoldOut,
    })),
  )

const HALL_SEATS = [2, 2, 4, 4, 4, 4, 6, 6, 2, 8]
const GARDEN_SEATS = [4, 4, 2, 2, 6, 4]

export const createTables = (): Table[] =>
  [...HALL_SEATS, ...GARDEN_SEATS].map((seats, i) => ({
    id: `table-${i + 1}`,
    no: i + 1,
    area: i < HALL_SEATS.length ? 'hall' : 'garden',
    seats,
  }))
