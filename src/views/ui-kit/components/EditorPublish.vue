<script setup lang="ts">
import dayjs from 'dayjs'
import type { ArticleStatus } from './useArticle'

const TONES = { draft: 'neutral', scheduled: 'info', published: 'success' } as const

defineProps<{ status: ArticleStatus; isDirty: boolean }>()
defineEmits<{ draft: []; publish: [] }>()
const publishOn = defineModel<string | null>('publishOn', { required: true })

const id = useId()
const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD')
</script>

<template>
  <PanelCard :title="$t('uiKit.editor.publish.title')">
    <template #actions>
      <StatusBadge :tone="TONES[status]">{{ $t(`uiKit.editor.status.${status}`) }}</StatusBadge>
    </template>
    <div class="space-y-4">
      <div class="space-y-1.5">
        <Label :for="`${id}-date`">{{ $t('uiKit.editor.publish.date') }}</Label>
        <DatePicker
          :id="`${id}-date`"
          v-model="publishOn"
          class="w-full"
          :min="tomorrow"
          :placeholder="$t('uiKit.editor.publish.now')"
        />
        <button
          v-if="publishOn"
          type="button"
          class="text-primary text-xs font-medium hover:underline"
          @click="publishOn = null"
        >
          {{ $t('uiKit.editor.publish.clearDate') }}
        </button>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <Button variant="outline" @click="$emit('draft')">
          {{ $t('uiKit.editor.publish.draft') }}
        </Button>
        <Button @click="$emit('publish')">
          {{ $t(publishOn ? 'uiKit.editor.publish.schedule' : 'uiKit.editor.publish.publish') }}
        </Button>
      </div>
      <p class="text-muted-foreground text-xs" role="status">
        {{ $t(isDirty ? 'uiKit.editor.publish.dirty' : 'uiKit.editor.publish.clean') }}
      </p>
    </div>
  </PanelCard>
</template>
