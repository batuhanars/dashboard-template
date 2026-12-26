<script setup lang="ts">
import { healthTone, statusTone } from '../projects'
import type { ProjectSummary } from './useProjectSummary'

/** Süren projede gidişat, diğerlerinde projenin durumu */
defineProps<{ project: ProjectSummary }>()
</script>

<template>
  <StatusBadge v-if="project.status === 'active'" :tone="healthTone[project.health]">
    {{ $t(`projects.health.${project.health}`) }}
  </StatusBadge>
  <StatusBadge v-else :tone="statusTone[project.status]">
    {{ $t(`projects.status.${project.status}`) }}
  </StatusBadge>
</template>
