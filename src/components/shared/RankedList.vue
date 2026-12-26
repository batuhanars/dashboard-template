<script setup lang="ts" generic="T extends string | number">
/** Büyükten küçüğe sıralı çubuklu liste. `selectable` ise satırlar düğme olur. */
const props = defineProps<{
  title: string
  subtitle?: string
  items: readonly { id: T; name: string; value: number; rank?: number }[]
  format: (value: number) => string
  selectable?: boolean
}>()
const selected = defineModel<T | null>('selected', { default: null })

const max = computed(() => props.items[0]?.value || 1)

function toggle(id: T) {
  if (props.selectable) selected.value = selected.value === id ? null : id
}
</script>

<template>
  <PanelCard :title="title" :subtitle="subtitle" flush content-class="pb-2">
    <component
      :is="selectable ? 'button' : 'div'"
      v-for="(item, i) in items"
      :key="item.id"
      :type="selectable ? 'button' : undefined"
      class="grid w-full grid-cols-[1.5rem_1fr_auto] items-center gap-x-2 gap-y-1.5 px-5 py-2 text-left text-sm transition-colors"
      :class="[selectable && 'hover:bg-muted/50', selected === item.id && 'bg-muted/60']"
      :aria-pressed="selectable ? selected === item.id : undefined"
      @click="toggle(item.id)"
    >
      <span class="text-muted-foreground text-xs tabular-nums">{{ item.rank ?? i + 1 }}</span>
      <span class="truncate font-medium">{{ item.name }}</span>
      <span class="tabular-nums">{{ format(item.value) }}</span>
      <ProgressBar
        class="col-span-2 col-start-2"
        :value="(item.value / max) * 100"
        :label="item.name"
      />
    </component>
    <EmptyState v-if="!items.length" :title="$t('common.noRecords')" />
  </PanelCard>
</template>
