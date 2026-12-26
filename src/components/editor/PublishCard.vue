<script setup lang="ts">
import dayjs from 'dayjs'
import { PUBLISH_TONES, type PublishStatus } from './publish-status'

/** Yayın durumu ve tarihi. Yayındaki yazıda tarih sorulmaz, düğmeler buna göre değişir. */
const props = defineProps<{
  status: PublishStatus
  isDirty: boolean
  /** Yayından kaldırılamayan içerik: taslak düğmesi çizilmez. */
  isPinned?: boolean
}>()
defineEmits<{ draft: []; publish: [] }>()
/** Verilmezse yayın tarihi sorulmaz. */
const publishOn = defineModel<string | null>('publishOn')

const id = useId()
const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD')
const isLive = computed(() => props.status === 'published')
const publishLabel = computed(() => {
  if (isLive.value) return 'update'
  return publishOn.value ? 'schedule' : 'publish'
})
const draftLabel = computed(() => (props.status === 'draft' ? 'draft' : 'unpublish'))
</script>

<template>
  <PanelCard :title="$t('editor.publish.title')">
    <template #actions>
      <StatusBadge :tone="PUBLISH_TONES[status]">{{ $t(`editor.status.${status}`) }}</StatusBadge>
    </template>
    <div class="space-y-4">
      <slot />
      <div v-if="!isLive && publishOn !== undefined" class="space-y-1.5">
        <Label :for="`${id}-date`">{{ $t('editor.publish.date') }}</Label>
        <DatePicker
          :id="`${id}-date`"
          v-model="publishOn"
          class="w-full"
          :min="tomorrow"
          :placeholder="$t('editor.publish.now')"
        />
        <button
          v-if="publishOn"
          type="button"
          class="text-primary text-xs font-medium hover:underline"
          @click="publishOn = null"
        >
          {{ $t('editor.publish.clearDate') }}
        </button>
      </div>
      <div class="grid auto-cols-fr grid-flow-col gap-2">
        <Button v-if="!isPinned" variant="outline" @click="$emit('draft')">
          {{ $t(`editor.publish.${draftLabel}`) }}
        </Button>
        <Button @click="$emit('publish')">{{ $t(`editor.publish.${publishLabel}`) }}</Button>
      </div>
      <slot name="actions" />
      <p class="text-muted-foreground text-xs" role="status">
        {{ $t(isDirty ? 'editor.publish.dirty' : 'editor.publish.clean') }}
      </p>
    </div>
  </PanelCard>
</template>
