<script setup lang="ts" generic="T extends { id: string }, C extends string">
/** Kartların bırakılabildiği sütun. Kartın çizimi `card`, alt kısım `footer` slot'undan gelir. */
const props = defineProps<{
  column: { id: C; label: string; dotClass: string }
  cards: readonly T[]
  /** Başlığın sağındaki kısa bilgi; toplam tutar gibi. */
  hint?: string
}>()
const emit = defineEmits<{ move: [id: string, column: C, beforeId: string | null] }>()
defineSlots<{
  card(props: {
    card: T
    isFirst: boolean
    isLast: boolean
    shift: (direction: 'up' | 'down') => void
  }): unknown
  footer?(): unknown
}>()
const draggingId = defineModel<string | null>('draggingId', { required: true })

const list = useTemplateRef<HTMLElement>('list')
/** Bırakılacak yer: bir kartın önü, sütunun sonu (`null`) ya da bu sütunun üstünde değil (`undefined`). */
const dropBefore = ref<string | null>()

// Sürükleme Esc ile iptal edilirse dragleave gelmeyebilir; işaret yine de kalkar
watch(draggingId, (id) => {
  if (!id) dropBefore.value = undefined
})

function startDrag(event: DragEvent, id: string) {
  if (!event.dataTransfer) return
  event.dataTransfer.effectAllowed = 'move'
  // Firefox veri taşımayan sürüklemeyi başlatmaz
  event.dataTransfer.setData('text/plain', id)
  draggingId.value = id
}

function onDragOver(event: DragEvent) {
  if (!draggingId.value) return
  event.preventDefault()
  const items = [...(list.value?.querySelectorAll<HTMLElement>('[data-card]') ?? [])]
  const next = items
    .filter((item) => item.dataset.card !== draggingId.value)
    .find((item) => {
      const box = item.getBoundingClientRect()
      return event.clientY < box.top + box.height / 2
    })
  dropBefore.value = next?.dataset.card ?? null
}

function onDragLeave(event: DragEvent) {
  const isInside = (event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)
  if (!isInside) dropBefore.value = undefined
}

function onDrop() {
  if (draggingId.value && dropBefore.value !== undefined)
    emit('move', draggingId.value, props.column.id, dropBefore.value)
  draggingId.value = null
}

function shift(index: number, direction: 'up' | 'down') {
  const card = props.cards[index]
  // Aşağı inmek, bir sonrakinin ardındaki kartın önüne geçmektir
  const target = direction === 'up' ? props.cards[index - 1] : props.cards[index + 2]
  if (card) emit('move', card.id, props.column.id, target?.id ?? null)
}
</script>

<template>
  <section
    class="bg-muted/60 min-w-0 snap-start rounded-xl border p-2 transition-colors"
    :class="dropBefore !== undefined && 'border-primary/40 bg-primary/5'"
    :aria-label="column.label"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop.prevent="onDrop"
  >
    <header class="flex items-center gap-2 px-2 py-1.5">
      <span class="size-2 rounded-full" :class="column.dotClass" />
      <h2 class="text-sm font-semibold">{{ column.label }}</h2>
      <span class="text-muted-foreground text-xs font-medium tabular-nums">{{ cards.length }}</span>
      <span v-if="hint" class="text-muted-foreground ml-auto text-xs font-medium tabular-nums">
        {{ hint }}
      </span>
    </header>

    <ul ref="list" class="mt-1 min-h-14">
      <TransitionGroup move-class="transition-transform duration-200 motion-reduce:transition-none">
        <li
          v-for="(card, index) in cards"
          :key="card.id"
          :data-card="card.id"
          draggable="true"
          class="relative cursor-grab pb-2 active:cursor-grabbing"
          :class="draggingId === card.id && 'opacity-40'"
          @dragstart="startDrag($event, card.id)"
          @dragend="draggingId = null"
        >
          <span
            v-if="dropBefore === card.id"
            class="bg-primary absolute inset-x-0 -top-[5px] h-0.5 rounded-full"
          />
          <slot
            name="card"
            :card="card"
            :is-first="index === 0"
            :is-last="index === cards.length - 1"
            :shift="(direction: 'up' | 'down') => shift(index, direction)"
          />
        </li>
      </TransitionGroup>
      <li v-if="dropBefore === null" class="bg-primary -mt-[5px] mb-[3px] h-0.5 rounded-full" />
      <li
        v-else-if="!cards.length"
        class="text-muted-foreground flex h-14 items-center justify-center text-xs"
      >
        {{ $t('kanban.empty') }}
      </li>
    </ul>

    <slot name="footer" />
  </section>
</template>
