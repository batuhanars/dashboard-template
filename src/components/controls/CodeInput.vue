<script setup lang="ts">
import { PinInputInput, PinInputRoot } from 'reka-ui'

/** Doğrulama kodu: haneler ayrı kutularda, yapıştırınca kendisi dağılır. */
const props = withDefaults(
  defineProps<{ id?: string; length?: number; disabled?: boolean; invalid?: boolean }>(),
  { id: undefined, length: 6 },
)
const emit = defineEmits<{ complete: [code: string] }>()
const model = defineModel<string>({ required: true })

// Ortadan silinen hane diğerlerini kaydırmasın diye kutular ayrı tutulur
const digits = ref<number[]>([])
watch(
  model,
  (code) => {
    if (code !== digits.value.join('')) digits.value = Array.from(code, Number)
  },
  { immediate: true },
)
function update(values: number[]) {
  digits.value = values
  model.value = values.join('')
}
</script>

<template>
  <PinInputRoot
    :id="id"
    :model-value="digits"
    type="number"
    otp
    :disabled="disabled"
    class="flex gap-2"
    @update:model-value="update($event as number[])"
    @complete="emit('complete', ($event as number[]).join(''))"
  >
    <PinInputInput
      v-for="index in props.length"
      :key="index"
      :index="index - 1"
      :aria-label="$t('common.digit', { index, total: props.length })"
      :aria-invalid="invalid || undefined"
      class="border-input dark:bg-input/30 focus:border-ring focus:ring-ring/50 aria-invalid:border-destructive h-11 w-full max-w-10 min-w-0 rounded-md border bg-transparent text-center text-lg font-semibold tabular-nums shadow-xs transition-[color,box-shadow] outline-none focus:ring-3 disabled:opacity-50"
    />
  </PinInputRoot>
</template>
