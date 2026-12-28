<script setup lang="ts">
import { formatDate } from '@/lib/format'
import type { LabSummary } from '../labs'
import LabLevelBadge from './LabLevelBadge.vue'

defineProps<{ title: string; labs: readonly LabSummary[]; emptyText: string }>()
</script>

<template>
  <PanelCard :title="title" flush>
    <template #actions><slot name="actions" /></template>
    <ul v-if="labs.length" class="divide-border/60 divide-y border-t">
      <li
        v-for="lab in labs"
        :key="lab.id"
        class="flex items-center justify-between gap-3 px-5 py-2.5 text-sm"
      >
        <div class="min-w-0">
          <RouterLink
            :to="{ name: 'health-lab', params: { id: lab.id } }"
            class="font-medium hover:underline"
          >
            {{ $t(`health.panel.${lab.panel}`) }}
          </RouterLink>
          <p class="text-muted-foreground text-xs tabular-nums">{{ formatDate(lab.orderedAt) }}</p>
        </div>
        <LabLevelBadge :lab="lab" />
      </li>
    </ul>
    <p v-else class="text-muted-foreground border-t px-5 py-6 text-center text-sm">
      {{ emptyText }}
    </p>
  </PanelCard>
</template>
