<script setup lang="ts">
import { formatDate } from '@/lib/format'
import type { PatientSummary } from '../patients'
import type { Prescription } from '../prescriptions'
import { useHealthStore } from '../store'
import { useHealthLabels } from './useHealthLabels'

/** Hastaya verilen reçete. Yazdırılınca çerçevesi kalkar. */
const props = defineProps<{ prescription: Prescription; patient: PatientSummary }>()

const { t } = useI18n()
const store = useHealthStore()
const { doctorName, drugName, dosageText } = useHealthLabels()

const doctor = computed(() => store.findDoctor(props.prescription.doctorId))
const allergies = computed(() =>
  props.patient.allergies.map((id) => t(`health.allergy.${id}`)).join(', '),
)
</script>

<template>
  <article
    class="bg-card text-card-foreground min-w-0 rounded-xl border p-5 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
  >
    <header class="flex flex-wrap items-start justify-between gap-6">
      <div>
        <p class="font-bold">{{ $t('health.clinic.name') }}</p>
        <p class="text-muted-foreground mt-1 text-xs whitespace-pre-line">
          {{ $t('health.clinic.address') }}
        </p>
      </div>
      <div class="sm:text-right">
        <h2 class="text-lg font-bold tracking-tight">{{ $t('health.prescription.title') }}</h2>
        <p class="text-muted-foreground text-sm tabular-nums">
          {{ prescription.no }} · {{ formatDate(prescription.date) }}
        </p>
      </div>
    </header>

    <dl class="mt-8 grid gap-6 text-sm sm:grid-cols-3">
      <div>
        <dt class="text-muted-foreground text-xs">{{ $t('health.field.patient') }}</dt>
        <dd class="mt-1 font-semibold">{{ patient.name }}</dd>
      </div>
      <div>
        <dt class="text-muted-foreground text-xs">{{ $t('health.patient.birthDate') }}</dt>
        <dd class="mt-1 font-medium">{{ formatDate(patient.birthDate) }}</dd>
      </div>
      <div>
        <dt class="text-muted-foreground text-xs">{{ $t('health.patient.allergies') }}</dt>
        <dd class="mt-1 font-medium" :class="allergies && 'text-destructive'">
          {{ allergies || $t('health.patient.noAllergy') }}
        </dd>
      </div>
    </dl>

    <ol class="divide-border/60 mt-8 divide-y border-y">
      <li
        v-for="(item, i) in prescription.items"
        :key="item.drugId"
        class="flex break-inside-avoid gap-4 py-4 text-sm"
      >
        <span class="text-muted-foreground w-5 shrink-0 tabular-nums">{{ i + 1 }}.</span>
        <div class="min-w-0 flex-1">
          <p class="font-semibold">{{ drugName(item.drugId) }}</p>
          <p class="mt-0.5 tabular-nums">
            {{ dosageText(item, store.findDrug(item.drugId)?.unit) }}
            <template v-if="item.timing !== 'any'">
              · {{ $t(`health.timing.${item.timing}`) }}
            </template>
          </p>
        </div>
        <p class="shrink-0 font-medium tabular-nums">
          {{ $t('health.drug.days', { count: item.days }) }}
        </p>
      </li>
    </ol>

    <div v-if="prescription.note" class="mt-6 text-sm">
      <p class="text-muted-foreground text-xs">{{ $t('health.prescription.note') }}</p>
      <p class="mt-1 break-words whitespace-pre-line">{{ prescription.note }}</p>
    </div>

    <footer class="mt-10 flex flex-wrap items-end justify-between gap-6 text-sm">
      <p class="text-muted-foreground max-w-xs text-xs">{{ $t('health.prescription.sample') }}</p>
      <div v-if="doctor" class="min-w-44 border-t pt-2 text-center">
        <p class="font-semibold">{{ doctorName(doctor.id) }}</p>
        <p class="text-muted-foreground text-xs">{{ $t(`health.branch.${doctor.branch}`) }}</p>
      </div>
    </footer>
  </article>
</template>
