<script setup lang="ts">
import { ChevronLeft, ChevronRight, Plus } from 'lucide-vue-next'
import type { CalendarView } from '@/lib/calendar'
import { CALENDAR_VIEWS } from '@/lib/calendar'

defineProps<{ label: string; createLabel: string }>()
const emit = defineEmits<{ shift: [direction: 1 | -1]; today: []; create: [] }>()
const view = defineModel<CalendarView>('view', { required: true })
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-4 gap-y-3 border-b px-4 py-3">
    <div class="flex items-center gap-1">
      <Button
        size="icon-sm"
        variant="ghost"
        :aria-label="$t('calendar.previous')"
        @click="emit('shift', -1)"
      >
        <ChevronLeft />
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        :aria-label="$t('calendar.next')"
        @click="emit('shift', 1)"
      >
        <ChevronRight />
      </Button>
      <Button size="sm" variant="outline" class="ml-1" @click="emit('today')">
        {{ $t('calendar.today') }}
      </Button>
    </div>
    <h2 class="min-w-0 flex-1 text-base font-semibold capitalize" aria-live="polite">
      {{ label }}
    </h2>
    <div class="flex flex-wrap items-center gap-2">
      <slot />
      <div class="bg-muted flex items-center gap-0.5 rounded-lg p-0.75">
        <button
          v-for="item in CALENDAR_VIEWS"
          :key="item"
          type="button"
          class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
          :class="
            view === item
              ? 'bg-card text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          "
          :aria-pressed="view === item"
          @click="view = item"
        >
          {{ $t(`calendar.view.${item}`) }}
        </button>
      </div>
      <Button size="sm" @click="emit('create')"><Plus />{{ createLabel }}</Button>
    </div>
  </div>
</template>
