<script setup lang="ts">
import { Star } from 'lucide-vue-next'
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'

const MAX_RATING = 5

/** Tıklayarak ya da ok tuşlarıyla puan verme. Salt okunur gösterim için RatingStars. */
defineProps<{ label: string; disabled?: boolean }>()
/** Henüz puan verilmediyse null */
const model = defineModel<number | null>({ required: true })
const hovered = ref<number | null>(null)
const shown = computed(() => hovered.value ?? model.value ?? 0)
</script>

<template>
  <RadioGroupRoot
    v-model="model"
    :aria-label="label"
    :disabled="disabled"
    orientation="horizontal"
    class="inline-flex w-fit"
    :class="disabled && 'opacity-50'"
    @pointerleave="hovered = null"
  >
    <RadioGroupItem
      v-for="star in MAX_RATING"
      :key="star"
      :value="star"
      :aria-label="$t('common.rating.give', { count: star }, star)"
      class="focus-visible:ring-ring/50 rounded p-0.5 transition-transform outline-none hover:scale-110 focus-visible:ring-3 disabled:pointer-events-none motion-reduce:transition-none"
      @pointerenter="hovered = star"
    >
      <Star
        class="size-6 transition-colors"
        :class="star <= shown ? 'fill-chart-4 text-chart-4' : 'text-muted-foreground/40'"
      />
    </RadioGroupItem>
  </RadioGroupRoot>
</template>
