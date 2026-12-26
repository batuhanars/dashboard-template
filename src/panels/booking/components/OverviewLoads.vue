<script setup lang="ts">
import { formatShare } from '@/lib/format'
import type { BookingOverview } from './useBookingOverview'

const props = defineProps<{ overview: BookingOverview }>()
const { loads } = props.overview
</script>

<template>
  <PanelCard
    :title="$t('booking.overview.loads')"
    :subtitle="$t('booking.overview.loadsDesc')"
    content-class="space-y-5"
  >
    <div v-for="item in loads" :key="item.id">
      <div class="flex items-center gap-3">
        <PersonAvatar :name="item.name" />
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium">{{ item.name }}</p>
          <p class="text-muted-foreground truncate text-xs">
            {{ $t(`booking.role.${item.role}`) }} ·
            {{ $t('booking.overview.appointments', { count: item.count }) }}
          </p>
        </div>
        <span class="text-sm font-semibold tabular-nums">{{ formatShare(item.load) }}</span>
      </div>
      <ProgressBar
        class="mt-2.5"
        :value="item.load"
        :label="$t('booking.overview.loadOf', { name: item.name })"
      />
    </div>
  </PanelCard>
</template>
