<script setup lang="ts">
import { formatDayMonth } from '@/lib/format'
import { stepIcon, type NextStep } from '../deals'
import { useCrmStore } from '../store'

/** Sonraki adım ve günü; günü geçtiyse kırmızı, bugünse belirgin yazılır. */
const props = defineProps<{ step: NextStep }>()
const store = useCrmStore()

const isOverdue = computed(() => props.step.date < store.today)
const isToday = computed(() => props.step.date === store.today)
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 tabular-nums"
    :class="[isOverdue && 'text-destructive font-medium', isToday && 'text-foreground font-medium']"
  >
    <component :is="stepIcon[step.type]" class="size-3.5 shrink-0" aria-hidden="true" />
    {{ $t(`crm.step.${step.type}`) }} ·
    {{ isToday ? $t('crm.today') : formatDayMonth(step.date) }}
    <span v-if="isOverdue" class="sr-only">{{ $t('crm.overdue') }}</span>
  </span>
</template>
