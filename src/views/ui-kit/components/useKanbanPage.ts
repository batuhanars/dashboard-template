import { toast } from 'vue-sonner'
import { moveCard } from '@/lib/kanban'
import type { KanbanCard, KanbanColumnId } from '@/lib/kanban'
import { createKanbanCards } from '@/lib/mocks/data/kanban'
import { foldText } from '@/lib/search'

/** Kanban sayfasının durumu; kartların sırası dizideki sıradır. */
export function useKanbanPage() {
  const { t } = useI18n()

  const cards = ref<KanbanCard[]>(createKanbanCards())
  const search = ref('')
  const assignee = ref<string | null>(null)
  const draggingId = ref<string | null>(null)
  /** Ekran okuyucuya taşıma sonucunu bildirir. */
  const announcement = ref('')

  const people = [...new Set(cards.value.flatMap((card) => card.assignee ?? []))].map((name) => ({
    id: name,
    name,
  }))
  const titleOf = (card: KanbanCard) => (card.titleKey ? t(card.titleKey) : card.title)

  const visible = computed(() => {
    const query = foldText(search.value.trim())
    return cards.value.filter(
      (card) =>
        (!assignee.value || card.assignee === assignee.value) &&
        foldText(titleOf(card)).includes(query),
    )
  })
  const cardsOf = (column: KanbanColumnId) => visible.value.filter((card) => card.column === column)

  function move(id: string, column: KanbanColumnId, beforeId: string | null) {
    const card = cards.value.find((item) => item.id === id)
    if (!card) return
    cards.value = moveCard(cards.value, id, { column }, beforeId)
    announcement.value = t('kanban.moved', {
      title: titleOf(card),
      column: t(`uiKit.kanban.column.${column}`),
    })
  }

  function add(column: KanbanColumnId, title: string) {
    // Süzgeç açıkken eklenen kart gizli kalmasın diye seçili kişiye atanır
    const card = { id: crypto.randomUUID(), column, title, assignee: assignee.value ?? undefined }
    cards.value = [...cards.value, card]
    search.value = ''
  }

  function remove(id: string) {
    const index = cards.value.findIndex((item) => item.id === id)
    const card = cards.value[index]
    if (!card) return
    cards.value = cards.value.filter((item) => item.id !== id)
    toast(t('uiKit.kanban.removed'), {
      action: {
        label: t('common.undo'),
        onClick: () => {
          cards.value = [...cards.value.slice(0, index), card, ...cards.value.slice(index)]
        },
      },
    })
  }

  return {
    add,
    announcement,
    assignee,
    cardsOf,
    draggingId,
    move,
    people,
    remove,
    search,
    titleOf,
  }
}
