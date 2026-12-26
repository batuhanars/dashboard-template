<script setup lang="ts">
import { daysBetween } from '@/lib/day'
import { type Phase } from '../projects'

const props = defineProps<{ phase: Phase }>()
const emit = defineEmits<{ save: [phase: Phase, withNext: boolean]; cancel: [] }>()

const start = ref<string | null>(props.phase.start)
const end = ref<string | null>(props.phase.end)
const withNext = ref(true)
const shift = computed(() => (end.value ? daysBetween(props.phase.end, end.value) : 0))

function submit() {
  if (!start.value || !end.value) return
  emit('save', { ...props.phase, start: start.value, end: end.value }, withNext.value)
}
</script>

<template>
  <form class="space-y-5 px-4 pb-4" @submit.prevent="submit">
    <div class="space-y-1.5">
      <div class="grid grid-cols-2 gap-3">
        <div class="space-y-1.5">
          <Label for="phase-start">{{ $t('projects.edit.start') }}</Label>
          <DatePicker id="phase-start" v-model="start" class="w-full" :max="end ?? undefined" />
        </div>
        <div class="space-y-1.5">
          <Label for="phase-end">{{ $t('projects.timeline.end') }}</Label>
          <DatePicker id="phase-end" v-model="end" class="w-full" :min="start ?? undefined" />
        </div>
      </div>
      <p class="text-muted-foreground text-xs">
        {{
          shift
            ? $t(shift > 0 ? 'projects.timeline.later' : 'projects.timeline.earlier', {
                count: Math.abs(shift),
              })
            : $t('projects.timeline.sameEnd')
        }}
      </p>
    </div>
    <div v-if="phase.id !== 'launch'" class="flex items-center justify-between gap-4">
      <Label for="phase-next" class="leading-snug">{{ $t('projects.timeline.withNext') }}</Label>
      <Switch id="phase-next" v-model="withNext" />
    </div>
    <div class="flex justify-end gap-2">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit" :disabled="!start || !end">{{ $t('common.save') }}</Button>
    </div>
  </form>
</template>
