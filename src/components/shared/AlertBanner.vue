<script setup lang="ts">
import type { Component } from 'vue'
import { CircleCheck, CircleX, Info, Megaphone, TriangleAlert, X } from 'lucide-vue-next'
import type { Tone } from '@/lib/tones'
import { toneClass } from '@/lib/tones'

const props = withDefaults(
  defineProps<{
    title: string
    description?: string
    tone?: Tone
    icon?: Component
    dismissible?: boolean
  }>(),
  { tone: 'info', description: undefined, icon: undefined },
)

const emit = defineEmits<{ dismiss: [] }>()

const defaultIcons: Record<Tone, Component> = {
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleX,
  info: Info,
  neutral: Megaphone,
}

const accentClass: Record<Tone, string> = {
  success: 'border-success/25',
  warning: 'border-warning/25',
  danger: 'border-destructive/25',
  info: 'border-info/25',
  neutral: 'border-border',
}

const urgent = computed(() => props.tone === 'danger' || props.tone === 'warning')
</script>

<template>
  <div
    :role="urgent ? 'alert' : 'status'"
    class="bg-card flex items-start gap-3 rounded-xl border p-4 shadow-xs"
    :class="accentClass[tone]"
  >
    <span
      class="flex size-8 shrink-0 items-center justify-center rounded-lg"
      :class="toneClass[tone]"
    >
      <component :is="icon ?? defaultIcons[tone]" class="size-4" />
    </span>
    <div class="min-w-0 flex-1 self-center">
      <p class="text-sm font-semibold">{{ title }}</p>
      <p v-if="description" class="text-muted-foreground mt-0.5 text-sm">{{ description }}</p>
      <div v-if="$slots.actions" class="mt-3 flex flex-wrap gap-2"><slot name="actions" /></div>
    </div>
    <button
      v-if="dismissible"
      class="text-muted-foreground hover:bg-accent hover:text-foreground flex size-7 shrink-0 items-center justify-center rounded-md transition-colors"
      :aria-label="$t('common.close')"
      @click="emit('dismiss')"
    >
      <X class="size-4" />
    </button>
  </div>
</template>
