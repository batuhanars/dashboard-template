<script setup lang="ts">
import { parseDecimal } from '@/lib/decimal'
import type { LabTest } from '../labs'
import { useHealthLabels } from './useHealthLabels'

const props = defineProps<{ tests: readonly LabTest[] }>()
const emit = defineEmits<{ save: [values: Record<string, number>] }>()

const { referenceText } = useHealthLabels()
/** Yazılırken metin olarak tutulur. */
const texts = ref<Record<string, string>>({})
const submitted = ref(false)

const values = computed(() =>
  props.tests.map(({ id }) => ({ id, value: parseDecimal(texts.value[id] ?? '') })),
)
const isInvalid = (id: string) =>
  submitted.value && !values.value.find((item) => item.id === id)?.value

function submit() {
  submitted.value = true
  const entries = values.value.flatMap(({ id, value }) => (value ? [[id, value] as const] : []))
  if (entries.length === props.tests.length) emit('save', Object.fromEntries(entries))
}
</script>

<template>
  <form novalidate @submit.prevent="submit">
    <div class="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      <div v-for="test in tests" :key="test.id" class="space-y-1.5">
        <Label :for="`result-${test.id}`">{{ $t(`health.test.${test.id}`) }}</Label>
        <div class="flex items-center gap-2">
          <Input
            :id="`result-${test.id}`"
            v-model="texts[test.id]"
            inputmode="decimal"
            autocomplete="off"
            :aria-invalid="isInvalid(test.id) || undefined"
            :aria-describedby="`result-${test.id}-hint`"
          />
          <span class="text-muted-foreground w-16 shrink-0 text-xs">{{ test.unit }}</span>
        </div>
        <p
          v-if="isInvalid(test.id)"
          :id="`result-${test.id}-hint`"
          class="text-destructive text-xs"
        >
          {{ $t('health.lab.invalidValue') }}
        </p>
        <p v-else :id="`result-${test.id}-hint`" class="text-muted-foreground text-xs tabular-nums">
          {{ $t('health.lab.normal', { range: referenceText(test) }) }}
        </p>
      </div>
    </div>
    <div class="mt-5 flex justify-end">
      <Button type="submit">{{ $t('health.lab.saveResult') }}</Button>
    </div>
  </form>
</template>
