<script setup lang="ts">
import { BellRing, Check, CircleCheck } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { formatShare } from '@/lib/format'
import { useEducationStore } from '../store'
import type { EducationOverview } from './useEducationOverview'

const props = defineProps<{ overview: EducationOverview }>()
const { idle } = props.overview
const { t } = useI18n()
const store = useEducationStore()

function remind(id: string, name: string) {
  store.setReminded(id, store.today)
  toast.success(t('education.toast.reminded', { name }), {
    action: { label: t('common.undo'), onClick: () => store.setReminded(id, null) },
  })
}
</script>

<template>
  <PanelCard
    :title="$t('education.overview.idle')"
    :subtitle="$t('education.overview.idleDesc')"
    flush
  >
    <ul v-if="idle.length" class="divide-border/60 divide-y border-t">
      <li v-for="item in idle" :key="item.id" class="flex items-center gap-3 px-5 py-3 text-sm">
        <PersonAvatar :name="item.student?.name ?? ''" />
        <div class="min-w-0 flex-1">
          <div class="flex items-baseline justify-between gap-3">
            <p class="truncate font-medium">{{ item.student?.name }}</p>
            <p class="text-muted-foreground shrink-0 text-xs">
              {{ $t('education.daysAgo', { count: item.days }) }}
            </p>
          </div>
          <p class="text-muted-foreground truncate text-xs">{{ item.course?.title }}</p>
          <div class="mt-1.5 flex items-center gap-2">
            <ProgressBar
              :value="item.progress"
              :label="$t('education.progressOf', { name: item.student?.name })"
            />
            <span class="w-9 shrink-0 text-right text-xs tabular-nums">
              {{ formatShare(item.progress) }}
            </span>
          </div>
        </div>
        <Button
          size="icon-sm"
          variant="outline"
          :disabled="!!item.remindedAt"
          :aria-label="
            $t(item.remindedAt ? 'education.overview.reminded' : 'education.overview.remindNamed', {
              name: item.student?.name,
            })
          "
          :title="$t(item.remindedAt ? 'education.overview.reminded' : 'education.overview.remind')"
          @click="remind(item.id, item.student?.name ?? '')"
        >
          <component :is="item.remindedAt ? Check : BellRing" />
        </Button>
      </li>
    </ul>
    <EmptyState v-else :icon="CircleCheck" :title="$t('education.overview.noIdle')" />
  </PanelCard>
</template>
