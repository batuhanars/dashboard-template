<script setup lang="ts">
import { presetRange, type DateRange } from '@/lib/date-range'
import { turkeyProvinces } from '@/lib/turkey-provinces'

const provinces = turkeyProvinces
  .map(({ plate, name }) => ({ value: plate, label: name, hint: String(plate).padStart(2, '0') }))
  .sort((a, b) => a.label.localeCompare(b.label, 'tr'))

const id = useId()
const province = ref<number | null>(null)
const date = ref<string | null>(null)
const FEATURES = ['parking', 'elevator', 'balcony', 'garden', 'pool'] as const
type Feature = (typeof FEATURES)[number]
const PRIORITIES = ['low', 'medium', 'high'] as const

const { t } = useI18n()
const priority = ref<(typeof PRIORITIES)[number]>('medium')
const priorities = computed(() =>
  PRIORITIES.map((value) => ({ value, label: t(`uiKit.forms.priority.${value}`) })),
)
const features = ref<Feature[]>(['parking', 'balcony'])
const featureItems = computed(() =>
  FEATURES.map((value) => ({ value, label: t(`uiKit.forms.feature.${value}`) })),
)
function toggleFeature(value: Feature) {
  features.value = features.value.includes(value)
    ? features.value.filter((item) => item !== value)
    : [...features.value, value]
}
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
      <ChoiceSelect
        :id="`${id}-priority`"
        v-model="priority"
        :label="$t('uiKit.forms.priorityLabel')"
        :items="priorities"
      />
      <div class="space-y-2 md:col-span-2">
        <p class="text-sm font-medium">{{ $t('uiKit.forms.features') }}</p>
        <ChipToggle
          :items="featureItems"
          :selected="features"
          :label="$t('uiKit.forms.features')"
          @toggle="toggleFeature"
        />
      </div>
    </div>
  </PanelCard>
</template>
