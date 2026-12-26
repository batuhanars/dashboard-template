<script setup lang="ts" generic="T extends string">
import { ChevronDown } from 'lucide-vue-next'

/** Başlığa basınca açılan bölümler. `multiple` yoksa biri açılınca diğeri kapanır. */
const props = defineProps<{
  items: readonly { value: T; title: string; hint?: string }[]
  multiple?: boolean
}>()
defineSlots<{ default: (scope: { item: { value: T; title: string } }) => unknown }>()
const opened = defineModel<T[]>({ default: () => [] })
const id = useId()

function toggle(value: T) {
  const isOpen = opened.value.includes(value)
  if (isOpen) opened.value = opened.value.filter((item) => item !== value)
  else opened.value = props.multiple ? [...opened.value, value] : [value]
}
</script>

<template>
  <div class="divide-y rounded-lg border">
    <div v-for="item in items" :key="item.value">
      <h3>
        <button
          :id="`${id}-${item.value}`"
          type="button"
          class="hover:bg-muted/40 focus-visible:ring-ring/50 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors outline-none focus-visible:ring-3"
          :aria-expanded="opened.includes(item.value)"
          :aria-controls="`${id}-${item.value}-panel`"
          @click="toggle(item.value)"
        >
          <span class="min-w-0 flex-1">{{ item.title }}</span>
          <span v-if="item.hint" class="text-muted-foreground text-xs font-normal">
            {{ item.hint }}
          </span>
          <ChevronDown
            class="text-muted-foreground size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none"
            :class="opened.includes(item.value) && 'rotate-180'"
          />
        </button>
      </h3>
      <Collapse
        :id="`${id}-${item.value}-panel`"
        role="region"
        :aria-labelledby="`${id}-${item.value}`"
        :open="opened.includes(item.value)"
      >
        <div class="text-muted-foreground px-4 pb-4 text-sm"><slot :item="item" /></div>
      </Collapse>
    </div>
  </div>
</template>
