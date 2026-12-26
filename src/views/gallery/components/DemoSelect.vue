<script setup lang="ts">
import { turkeyProvinces } from '@/lib/turkey-provinces'

const PRIORITIES = ['low', 'medium', 'high'] as const
const provinces = turkeyProvinces
  .map(({ plate, name }) => ({ value: plate, label: name, hint: String(plate).padStart(2, '0') }))
  .sort((a, b) => a.label.localeCompare(b.label, 'tr'))

const { t } = useI18n()
const id = useId()
const priority = ref<(typeof PRIORITIES)[number]>('medium')
const priorities = computed(() =>
  PRIORITIES.map((value) => ({ value, label: t(`gallery.forms.priority.${value}`) })),
)
const province = ref<number | null>(null)
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-3">
    <ChoiceSelect
      :id="`${id}-priority`"
      v-model="priority"
      :label="$t('gallery.forms.priorityLabel')"
      :items="priorities"
    />
    <div class="space-y-1.5">
      <Label :for="`${id}-province`">{{ $t('gallery.demo.searchable') }}</Label>
      <SearchSelect
        :id="`${id}-province`"
        v-model="province"
        :items="provinces"
        :placeholder="$t('gallery.forms.provincePlaceholder')"
        clearable
      />
    </div>
    <div class="space-y-1.5">
      <Label :for="`${id}-disabled`">{{ $t('gallery.state.disabled') }}</Label>
      <Select disabled>
        <SelectTrigger :id="`${id}-disabled`" class="w-full">
          <SelectValue :placeholder="$t('gallery.forms.priorityLabel')" />
        </SelectTrigger>
        <SelectContent />
      </Select>
    </div>
  </div>
</template>
