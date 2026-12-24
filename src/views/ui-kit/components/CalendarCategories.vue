<script setup lang="ts">
import { EVENT_CATEGORIES } from '@/lib/calendar'
import { toneClass } from '@/lib/tones'
import { categoryMeta } from './calendarCategories'

const id = useId()
const store = useCalendarStore()
</script>

<template>
  <PanelCard :title="$t('uiKit.calendar.categories')" content-class="space-y-3">
    <div v-for="category in EVENT_CATEGORIES" :key="category" class="flex items-center gap-3">
      <Checkbox
        :id="`${id}-${category}`"
        :model-value="!store.hiddenCategories.includes(category)"
        @update:model-value="store.toggleCategory(category)"
      />
      <Label :for="`${id}-${category}`" class="flex-1">
        {{ $t(`uiKit.calendar.category.${category}`) }}
      </Label>
      <span
        class="flex size-6 items-center justify-center rounded-md"
        :class="toneClass[categoryMeta[category].tone]"
      >
        <component :is="categoryMeta[category].icon" class="size-3.5" />
      </span>
    </div>
  </PanelCard>
</template>
