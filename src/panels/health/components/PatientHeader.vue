<script setup lang="ts">
import { ChevronDown, ClipboardPlus, FlaskConical, Pencil, UserPlus } from 'lucide-vue-next'
import { formatDate } from '@/lib/format'
import { LAB_PANELS, type LabPanel } from '../labs'
import type { PatientSummary } from '../patients'

defineProps<{ patient: PatientSummary }>()
defineEmits<{ edit: []; checkIn: []; orderLab: [panel: LabPanel] }>()
</script>

<template>
  <header>
    <BackLink to="health-patients">{{ $t('health.patient.back') }}</BackLink>
    <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="text-xl font-bold tracking-tight">{{ patient.name }}</h1>
          <StatusBadge v-if="patient.open" tone="info">
            {{ $t(`health.stage.${patient.open.status}`) }}
          </StatusBadge>
        </div>
        <p class="text-muted-foreground mt-0.5 text-sm">
          {{ $t('health.years', { count: patient.age }) }} · {{ $t(`health.sex.${patient.sex}`) }} ·
          {{ $t('health.patient.since', { date: formatDate(patient.registeredAt) }) }}
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="icon"
          :aria-label="$t('health.patient.edit')"
          :data-tip="$t('health.patient.edit')"
          @click="$emit('edit')"
        >
          <Pencil />
        </Button>
        <Button v-if="!patient.open" variant="outline" @click="$emit('checkIn')">
          <UserPlus />{{ $t('health.checkIn.title') }}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="outline">
              <FlaskConical />{{ $t('health.lab.order') }}<ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              v-for="panel in LAB_PANELS"
              :key="panel"
              @select="$emit('orderLab', panel)"
            >
              {{ $t(`health.panel.${panel}`) }}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button as-child>
          <RouterLink :to="{ name: 'health-prescribe', params: { id: patient.id } }">
            <ClipboardPlus />{{ $t('health.prescription.new') }}
          </RouterLink>
        </Button>
      </div>
    </div>
  </header>
</template>
