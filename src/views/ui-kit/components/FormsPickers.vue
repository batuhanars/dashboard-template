<script setup lang="ts">
import { presetRange, type DateRange } from '@/lib/date-range'
import { turkeyProvinces } from '@/lib/turkey-provinces'

const provinces = turkeyProvinces
  .map(({ plate, name }) => ({ value: plate, label: name, hint: String(plate).padStart(2, '0') }))
  .sort((a, b) => a.label.localeCompare(b.label, 'tr'))

const id = useId()
const province = ref<number | null>(null)
const date = ref<string | null>(null)
const range = ref<DateRange | null>(presetRange('last30'))
</script>

<template>
  <PanelCard :title="$t('uiKit.forms.pickers')" :subtitle="$t('uiKit.forms.pickersDesc')">
    <div class="grid gap-4 md:grid-cols-3">
      <div class="space-y-2">
        <Label :for="`${id}-province`">{{ $t('uiKit.forms.province') }}</Label>
        <SearchSelect
          :id="`${id}-province`"
          v-model="province"
          :items="provinces"
          :placeholder="$t('uiKit.forms.provincePlaceholder')"
          clearable
        />
      </div>
      <div class="space-y-2">
        <Label :for="`${id}-date`">{{ $t('uiKit.forms.deliveryDate') }}</Label>
        <DatePicker :id="`${id}-date`" v-model="date" />
      </div>
      <div class="space-y-2">
        <Label :for="`${id}-range`">{{ $t('uiKit.forms.reportRange') }}</Label>
        <DateRangePicker :id="`${id}-range`" v-model="range" clearable align="end" />
      </div>
    </div>
  </PanelCard>
</template>
