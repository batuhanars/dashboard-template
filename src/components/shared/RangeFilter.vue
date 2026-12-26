<script setup lang="ts">
import { SlidersHorizontal, X } from 'lucide-vue-next'
import { formatCurrency } from '@/lib/format'
import type { NumberRange } from '@/lib/number-range'

/** Listelerde fiyat gibi sayı aralığı süzgeci. Süzgeç yokken değer null'dır. */
const props = withDefaults(
  defineProps<{
    label: string
    bounds: { min: number; max: number; step: number }
    format?: (value: number) => string
  }>(),
  { format: formatCurrency },
)
const model = defineModel<NumberRange | null>({ required: true })

const open = ref(false)
const draft = ref<number[]>([])
const text = computed(() =>
  model.value ? `${props.format(model.value.min)} – ${props.format(model.value.max)}` : props.label,
)
watch(open, (isOpen) => {
  const { min, max } = props.bounds
  if (isOpen) {
    draft.value = [Math.max(min, model.value?.min ?? min), Math.min(max, model.value?.max ?? max)]
  }
})

function apply() {
  const [min = props.bounds.min, max = props.bounds.max] = draft.value
  const isWhole = min === props.bounds.min && max === props.bounds.max
  model.value = isWhole ? null : { min, max }
  open.value = false
}
</script>

<template>
  <div class="relative">
    <PopoverCard v-model:open="open" :label="label" align="end">
      <template #trigger>
        <Button
          variant="outline"
          class="w-full justify-start font-normal"
          :class="model ? 'has-[>svg]:pr-9' : 'text-muted-foreground'"
        >
          <SlidersHorizontal class="text-muted-foreground" />
          <span class="truncate">{{ text }}</span>
        </Button>
      </template>
      <RangeSlider v-model="draft" :label="label" v-bind="bounds" :format="format" />
      <Button size="sm" class="mt-4 w-full" @click="apply">{{ $t('common.apply') }}</Button>
    </PopoverCard>
    <button
      v-if="model"
      type="button"
      class="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex w-8 items-center justify-center"
      :aria-label="$t('picker.clear')"
      @click="model = null"
    >
      <X class="size-3.5" />
    </button>
  </div>
</template>
