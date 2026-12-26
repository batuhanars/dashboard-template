<script setup lang="ts">
import { CalendarX2 } from 'lucide-vue-next'
import type { ItemsByDay } from '@/lib/calendar'
import { fromDateKey } from '@/lib/calendar'

const props = defineProps<{ days: string[]; today: string; itemsByDay: ItemsByDay }>()
const emit = defineEmits<{ edit: [id: string] }>()

const { locale } = useI18n()

const groups = computed(() => {
  const format = new Intl.DateTimeFormat(locale.value, {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  })
  return props.days.flatMap((date) => {
    const items = props.itemsByDay[date]
    return items?.length ? { date, label: format.format(fromDateKey(date)), items } : []
  })
})
</script>

<template>
  <EmptyState v-if="!groups.length" :icon="CalendarX2" :title="$t('calendar.empty')" />
  <div v-else class="divide-y">
    <section v-for="group in groups" :key="group.date" class="py-2">
      <h3
        class="px-5 py-1.5 text-xs font-semibold"
        :class="group.date === today ? 'text-primary' : 'text-muted-foreground'"
      >
        {{ group.label }}
        <template v-if="group.date === today"> · {{ $t('calendar.today') }}</template>
      </h3>
      <CalendarEventRow
        v-for="item in group.items"
        :key="item.id"
        :item="item"
        @select="emit('edit', item.id)"
      />
    </section>
  </div>
</template>
