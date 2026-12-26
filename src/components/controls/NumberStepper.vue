<script setup lang="ts">
import { Minus, Plus } from 'lucide-vue-next'
import {
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
} from 'reka-ui'
import { cn } from '@/lib/utils'

/** Artı/eksi düğmeli sayı kutusu. Boşken değer null olur; sayı seçili dilde yazılır. */
defineProps<{
  id?: string
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  invalid?: boolean
  /** Kutunun sağındaki birim: dk, kg, adet. */
  unit?: string
}>()
const model = defineModel<number | null>({ required: true })
const { locale } = useI18n()

const BUTTON_CLASS =
  'text-muted-foreground hover:bg-accent hover:text-foreground flex w-9 shrink-0 items-center justify-center transition-colors outline-none disabled:pointer-events-none disabled:opacity-40'
</script>

<template>
  <NumberFieldRoot
    :id="id"
    :model-value="model"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :locale="locale"
    disable-wheel-change
    :class="
      cn(
        'border-input dark:bg-input/30 focus-within:border-ring focus-within:ring-ring/50 flex h-9 w-full items-stretch overflow-hidden rounded-md border shadow-xs transition-[color,box-shadow] focus-within:ring-3 data-[disabled]:opacity-50',
        invalid && 'border-destructive ring-destructive/20',
      )
    "
    @update:model-value="model = Number.isFinite($event) ? $event : null"
  >
    <NumberFieldDecrement :class="[BUTTON_CLASS, 'border-r']" :aria-label="$t('common.decrease')">
      <Minus class="size-3.5" />
    </NumberFieldDecrement>
    <div class="flex min-w-0 flex-1 items-center justify-center gap-1 px-2">
      <NumberFieldInput
        :aria-invalid="invalid || undefined"
        class="w-full min-w-0 bg-transparent text-base tabular-nums outline-none md:text-sm"
        :class="unit ? 'text-right' : 'text-center'"
      />
      <span v-if="unit" class="text-muted-foreground w-full text-sm">{{ unit }}</span>
    </div>
    <NumberFieldIncrement :class="[BUTTON_CLASS, 'border-l']" :aria-label="$t('common.increase')">
      <Plus class="size-3.5" />
    </NumberFieldIncrement>
  </NumberFieldRoot>
</template>
