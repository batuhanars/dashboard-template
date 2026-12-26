import { moveCard } from '@/lib/kanban'
import { createMenu, createTables } from './data/menu'
import { createHistory, createTodayOrders, targetOf } from './data/orders'
import { billsOf, summarizeTable, type Bill, type TableSummary } from './floor'
import type { MenuItem, MenuItemDraft } from './menu'
import {
  statusChanges,
  type BoardStatus,
  type Order,
  type OrderDraft,
  type OrderStatus,
  type Payment,
  type Table,
} from './orders'

const CLOCK_INTERVAL = 15_000

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useRestaurantStore = defineStore('panel-restaurant', () => {
  const menu = shallowRef<MenuItem[]>(createMenu())
  const tables = shallowRef<Table[]>(createTables())
  /** Önceki günler; değişmez */
  const history = shallowRef<readonly Order[]>(createHistory(menu.value, tables.value))
  /** Bugün, geliş sırasıyla; mutfak panosu da bu sırayı kullanır */
  const orders = shallowRef<Order[]>(createTodayOrders(menu.value, tables.value))
  /** Bekleme süreleri bu saatle ilerler. */
  const now = useNow({ interval: CLOCK_INTERVAL })

  const find = (id: string) => orders.value.find((order) => order.id === id)
  const tableNo = (id: string | null) => tables.value.find((table) => table.id === id)?.no

  /** Masalar; açık hesapları ve durumlarıyla. */
  const floor = computed<TableSummary[]>(() =>
    tables.value.map((table) => summarizeTable(table, orders.value)),
  )
  /** Bugün kapanan masa hesapları */
  const bills = computed<Bill[]>(() => billsOf(orders.value))

  function targetFor(lines: OrderDraft['lines']): number {
    const ids = lines.map(({ itemId }) => itemId)
    return targetOf(menu.value.filter(({ id }) => ids.includes(id)))
  }

  function add(draft: OrderDraft): Order {
    const isDineIn = draft.channel === 'dineIn'
    const createdAt = new Date().toISOString()
    const order: Order = {
      ...draft,
      id: crypto.randomUUID(),
      no: Math.max(0, ...orders.value.map(({ no }) => no)) + 1,
      status: 'new',
      createdAt,
      targetMinutes: targetFor(draft.lines),
      readyAt: null,
      servedAt: null,
      paidAt: isDineIn ? null : createdAt,
      payment: isDineIn ? null : 'card',
    }
    orders.value = [...orders.value, order]
    return order
  }

  /** Kanal değişirse ödeme bilgisi yeni kanala göre baştan başlar. */
  function update(id: string, draft: OrderDraft): void {
    const targetMinutes = targetFor(draft.lines)
    orders.value = orders.value.map((item) =>
      item.id === id
        ? {
            ...item,
            ...draft,
            targetMinutes,
            ...(item.channel !== draft.channel &&
              (draft.channel === 'dineIn'
                ? { paidAt: null, payment: null }
                : { paidAt: item.createdAt, payment: 'card' as const })),
          }
        : item,
    )
  }

  function setStatus(id: string, status: OrderStatus): void {
    const changedAt = new Date().toISOString()
    orders.value = orders.value.map((item) =>
      item.id === id ? { ...item, ...statusChanges(item, status, changedAt) } : item,
    )
  }

  /** Panoda taşır: durumu değişir, `beforeId` siparişinin önüne ya da sütunun sonuna geçer. */
  function move(id: string, status: BoardStatus, beforeId: string | null): void {
    const order = find(id)
    if (!order) return
    const changes = statusChanges(order, status, new Date().toISOString())
    orders.value = moveCard(orders.value, id, changes, beforeId)
  }

  const isOnTable = (order: Order, tableId: string) => order.tableId === tableId && !order.paidAt

  /** Masanın bütün açık siparişlerini tek hesap olarak kapatır. */
  function payTable(tableId: string, payment: Payment): void {
    const paidAt = new Date().toISOString()
    orders.value = orders.value.map((item) =>
      isOnTable(item, tableId) ? { ...item, paidAt, payment } : item,
    )
  }

  function moveTable(tableId: string, targetId: string): void {
    orders.value = orders.value.map((item) =>
      isOnTable(item, tableId) ? { ...item, tableId: targetId } : item,
    )
  }

  function addItem(draft: MenuItemDraft): void {
    menu.value = [...menu.value, { ...draft, id: crypto.randomUUID(), available: true }]
  }

  function updateItem(id: string, changes: Partial<MenuItem>): void {
    menu.value = menu.value.map((item) => (item.id === id ? { ...item, ...changes } : item))
  }

  function removeItem(id: string): void {
    menu.value = menu.value.filter((item) => item.id !== id)
  }

  /** Listedeki ürünlerin fiyatını değiştirir. */
  function setPrices(prices: ReadonlyMap<string, number>): void {
    menu.value = menu.value.map((item) => ({ ...item, price: prices.get(item.id) ?? item.price }))
  }

  function restoreMenu(previous: readonly MenuItem[]): void {
    menu.value = [...previous]
  }

  /** Geri alma: listenin önceki hali döner. */
  function restore(previous: readonly Order[]): void {
    orders.value = [...previous]
  }

  return {
    menu,
    tables,
    history,
    orders,
    now,
    floor,
    bills,
    find,
    tableNo,
    add,
    update,
    setStatus,
    move,
    payTable,
    moveTable,
    restore,
    addItem,
    updateItem,
    removeItem,
    setPrices,
    restoreMenu,
  }
})
