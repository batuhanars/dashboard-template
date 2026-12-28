<script setup lang="ts">
import { TriangleAlert } from 'lucide-vue-next'
import { formatDate } from '@/lib/format'
import type { Allergy } from '../patients'
import { allergyConflicts, type ActiveDrug } from '../prescriptions'
import { useHealthStore } from '../store'
import { useHealthLabels } from './useHealthLabels'

/** Şu anda kullanılan ilaçlar; satır reçetesine gider, alerjiyle çakışan ilaç işaretlenir. */
const props = defineProps<{ drugs: readonly ActiveDrug[]; allergies: readonly Allergy[] }>()
const store = useHealthStore()
const { drugName, dosageText } = useHealthLabels()

const rows = computed(() =>
  props.drugs.map((drug) => {
    const info = store.findDrug(drug.drugId)
    return { ...drug, conflicts: info ? allergyConflicts(info, props.allergies) : [] }
  }),
)
</script>

<template>
  <PanelCard :title="$t('health.patient.drugs')" flush>
    <ul v-if="drugs.length" class="divide-border/60 divide-y border-t">
      <li v-for="drug in rows" :key="drug.drugId" class="px-5 py-2.5 text-sm">
        <RouterLink
          :to="{ name: 'health-prescription', params: { no: drug.prescriptionNo } }"
          class="font-medium hover:underline"
        >
          {{ drugName(drug.drugId) }}
        </RouterLink>
        <p class="text-muted-foreground text-xs tabular-nums">
          {{ dosageText(drug, store.findDrug(drug.drugId)?.unit) }} ·
          {{ $t('health.drug.until', { date: formatDate(drug.until) }) }}
        </p>
        <p
          v-if="drug.conflicts.length"
          class="text-destructive mt-0.5 flex items-center gap-1.5 text-xs font-medium"
        >
          <TriangleAlert class="size-3.5 shrink-0" aria-hidden="true" />
          {{
            $t('health.flow.allergy', {
              list: drug.conflicts.map((id) => $t(`health.allergy.${id}`)).join(', '),
            })
          }}
        </p>
      </li>
    </ul>
    <p v-else class="text-muted-foreground border-t px-5 py-6 text-center text-sm">
      {{ $t('health.patient.noDrugs') }}
    </p>
  </PanelCard>
</template>
