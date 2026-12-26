<script setup lang="ts" generic="T extends string">
/** Birden çok seçilebilen etiketler. */
defineProps<{
  items: readonly { value: T; label: string }[]
  selected: readonly T[]
  label: string
}>()
defineEmits<{ toggle: [value: T] }>()
</script>

<template>
  <div role="group" :aria-label="label" class="flex flex-wrap gap-1.5">
    <button
      v-for="item in items"
      :key="item.value"
      type="button"
      :aria-pressed="selected.includes(item.value)"
      class="focus-visible:ring-ring/50 rounded-full border px-3 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-3"
      :class="
        selected.includes(item.value)
          ? 'border-primary bg-primary/10 text-primary'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
      "
      @click="$emit('toggle', item.value)"
    >
      {{ item.label }}
    </button>
  </div>
</template>
