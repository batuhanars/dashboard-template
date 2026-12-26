<script setup lang="ts">
import { presetRange, type DateRange } from '@/lib/date-range'

const id = useId()
const date = ref<string | null>(null)
const range = ref<DateRange | null>(presetRange('last30'))
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2">
    <div class="space-y-1.5">
      <Label :for="`${id}-date`">{{ $t('gallery.forms.deliveryDate') }}</Label>
      <DatePicker :id="`${id}-date`" v-model="date" class="w-full" />
    </div>
    <div class="space-y-1.5">
      <Label :for="`${id}-range`">{{ $t('gallery.forms.reportRange') }}</Label>
      <DateRangePicker :id="`${id}-range`" v-model="range" class="w-full" clearable align="end" />
    </div>
  </div>
</template>
