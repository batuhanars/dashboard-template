<script setup lang="ts">
import { turkeyProvinces } from '@/lib/turkey-provinces'

const TOPICS = ['design', 'software', 'marketing', 'sales', 'support', 'finance'] as const
const MAX_TAGS = 2
const provinces = turkeyProvinces
  .map(({ plate, name }) => ({ value: plate, label: name, hint: String(plate).padStart(2, '0') }))
  .sort((a, b) => a.label.localeCompare(b.label, 'tr'))

const { t } = useI18n()
const id = useId()
const topics = ref<(typeof TOPICS)[number][]>(['design', 'software'])
const cities = ref([6, 34, 35, 16])
const topicItems = computed(() =>
  TOPICS.map((value) => ({ value, label: t(`gallery.forms.topic.${value}`) })),
)
</script>

<template>
  <div class="grid items-start gap-4 sm:grid-cols-2">
    <div class="space-y-1.5 sm:col-span-2">
      <Label :for="`${id}-topics`">{{ $t('gallery.forms.topics') }}</Label>
      <MultiSelect
        :id="`${id}-topics`"
        v-model="topics"
        :items="topicItems"
        :placeholder="$t('gallery.forms.topicsPlaceholder')"
      />
    </div>
    <div class="space-y-1.5">
      <Label :for="`${id}-cities`">{{ $t('gallery.state.short') }}</Label>
      <MultiSelect
        :id="`${id}-cities`"
        v-model="cities"
        :items="provinces"
        :max-tags="MAX_TAGS"
        :placeholder="$t('gallery.forms.provincePlaceholder')"
      />
    </div>
    <div class="space-y-1.5">
      <Label :for="`${id}-disabled`">{{ $t('gallery.state.disabled') }}</Label>
      <MultiSelect :id="`${id}-disabled`" :model-value="['sales']" :items="topicItems" disabled />
    </div>
  </div>
</template>
