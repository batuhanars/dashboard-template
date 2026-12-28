<script setup lang="ts">
import type { HealthOverview } from './useHealthOverview'
import { useHealthLabels } from './useHealthLabels'

const props = defineProps<{ overview: HealthOverview }>()
const { doctors } = props.overview
const { doctorName, patientName } = useHealthLabels()
</script>

<template>
  <PanelCard
    :title="$t('health.overview.doctors')"
    :subtitle="$t('health.overview.doctorsDesc')"
    flush
  >
    <ul class="divide-border/60 divide-y border-t">
      <li v-for="doctor in doctors" :key="doctor.id">
        <RouterLink
          :to="{ name: 'health-flow', query: { doctor: doctor.id } }"
          class="hover:bg-muted/50 focus-visible:ring-ring/50 flex items-center gap-3 px-5 py-2.5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
        >
          <PersonAvatar :name="doctor.name" />
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium">{{ doctorName(doctor.id) }}</p>
            <p class="text-muted-foreground truncate text-xs">
              {{
                doctor.exam
                  ? patientName(doctor.exam.patientId)
                  : $t(`health.branch.${doctor.branch}`)
              }}
            </p>
          </div>
          <div class="shrink-0 text-right">
            <StatusBadge :tone="doctor.exam ? 'info' : 'success'">
              {{ $t(doctor.exam ? 'health.overview.inExam' : 'health.overview.free') }}
            </StatusBadge>
            <p class="text-muted-foreground mt-1 text-xs tabular-nums">
              {{ $t('health.overview.load', { waiting: doctor.waiting, seen: doctor.seen }) }}
            </p>
          </div>
        </RouterLink>
      </li>
    </ul>
  </PanelCard>
</template>
