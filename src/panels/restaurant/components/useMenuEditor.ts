import { toast } from 'vue-sonner'
import type { MenuItem, MenuItemDraft } from '../menu'
import { useRestaurantStore } from '../store'

/** Menü değişiklikleri; hepsi bildirimden geri alınabilir. */
export function useMenuEditor() {
  const { t } = useI18n()
  const store = useRestaurantStore()

  const open = ref(false)
  const editing = shallowRef<MenuItem | null>(null)

  function run(message: string, change: () => void) {
    const previous = store.menu
    change()
    toast.success(message, {
      action: { label: t('common.undo'), onClick: () => store.restoreMenu(previous) },
    })
  }

  function start(item: MenuItem | null) {
    editing.value = item
    open.value = true
  }

  function save(draft: MenuItemDraft) {
    const id = editing.value?.id
    run(t(`restaurant.toast.${id ? 'itemSaved' : 'itemAdded'}`, { name: draft.name }), () =>
      id ? store.updateItem(id, draft) : store.addItem(draft),
    )
    open.value = false
  }

  function remove() {
    if (!editing.value) return
    const { id, name } = editing.value
    run(t('restaurant.toast.itemRemoved', { name }), () => store.removeItem(id))
    open.value = false
  }

  const setAvailable = ({ id, name }: MenuItem, available: boolean) =>
    run(t(`restaurant.toast.${available ? 'available' : 'soldOut'}`, { name }), () =>
      store.updateItem(id, { available }),
    )

  const setPrices = (prices: ReadonlyMap<string, number>) =>
    run(t('restaurant.toast.prices', { count: prices.size }), () => store.setPrices(prices))

  return { open, editing, start, save, remove, setAvailable, setPrices }
}

export type MenuEditor = ReturnType<typeof useMenuEditor>
