<script setup lang="ts">
import type { CalendarItem } from '@/lib/calendar'
import { toneClass } from '@/lib/tones'

defineProps<{ item: CalendarItem; dateLabel?: string }>()
const emit = defineEmits<{ select: [] }>()
</script>

<template>
  <button
    type="button"
    class="hover:bg-muted/50 flex w-full items-center gap-3 px-5 py-2.5 text-left transition-colors"
    @click="emit('select')"
  >
    <span
      class="flex size-8 shrink-0 items-center justify-center rounded-lg"
      :class="toneClass[item.tone]"
      :data-tip="item.kind"
    >
      <component :is="item.icon" class="size-4" />
    </span>
    <span class="min-w-0 flex-1">
      <span class="block truncate text-sm font-medium">{{ item.title }}</span>
      <span class="text-muted-foreground block truncate text-xs tabular-nums">
        <template v-if="dateLabel">{{ dateLabel }} · </template>{{ item.start }}–{{ item.end
        }}<template v-if="item.detail"> · {{ item.detail }}</template>
      </span>
    </span>
  </button>
</template>
