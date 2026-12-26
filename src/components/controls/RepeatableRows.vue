<script setup lang="ts" generic="T extends { id: string }">
import { Plus, Trash2 } from 'lucide-vue-next'

/** Çoğaltılabilen satırlar: telefon numaraları, ürün seçenekleri gibi. Satırın kendisi slot'ta çizilir. */
const props = withDefaults(
  defineProps<{ create: () => T; addLabel: string; min?: number; max?: number }>(),
  { min: 1, max: 10 },
)
defineSlots<{
  default: (scope: { item: T; index: number; update: (changes: Partial<T>) => void }) => unknown
}>()
const rows = defineModel<T[]>({ required: true })
const list = useTemplateRef<HTMLElement>('list')

function update(id: string, changes: Partial<T>) {
  rows.value = rows.value.map((row) => (row.id === id ? { ...row, ...changes } : row))
}
async function add() {
  rows.value = [...rows.value, props.create()]
  await nextTick()
  list.value?.lastElementChild?.querySelector<HTMLElement>('input, button')?.focus()
}
function remove(id: string) {
  rows.value = rows.value.filter((row) => row.id !== id)
}
</script>

<template>
  <div class="space-y-2">
    <ul ref="list" class="space-y-2">
      <li v-for="(item, index) in rows" :key="item.id" class="flex items-start gap-2">
        <div class="min-w-0 flex-1">
          <slot :item="item" :index="index" :update="(changes) => update(item.id, changes)" />
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          class="text-muted-foreground hover:text-destructive"
          :disabled="rows.length <= min"
          :aria-label="$t('common.removeRow', { index: index + 1 })"
          @click="remove(item.id)"
        >
          <Trash2 />
        </Button>
      </li>
    </ul>
    <Button type="button" variant="outline" size="sm" :disabled="rows.length >= max" @click="add">
      <Plus />{{ addLabel }}
    </Button>
  </div>
</template>
