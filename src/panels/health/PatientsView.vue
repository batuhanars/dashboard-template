<script setup lang="ts">
import { UserPlus } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import PatientSheet from './components/PatientSheet.vue'
import { usePatientColumns } from './components/usePatientColumns'
import { usePatientsPage } from './components/usePatientsPage'
import type { PatientDraft } from './patients'
import { useHealthStore } from './store'

const { t } = useI18n()
const router = useRouter()
const store = useHealthStore()
const { group, search, sorting, pageIndex, counts, pageCount, rows } = usePatientsPage()
const columns = usePatientColumns()
const adding = ref(false)

const tabs = computed(() =>
  counts.value.map((item) => ({
    ...item,
    label: item.value === 'all' ? t('common.all') : t(`health.patientFilter.${item.value}`),
  })),
)

function add(draft: PatientDraft) {
  const id = store.addPatient(draft)
  adding.value = false
  toast.success(t('health.toast.patientAdded'))
  router.push({ name: 'health-patient', params: { id } })
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('health.nav.patients') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('health.patient.subtitle') }}</p>
      </div>
      <Button @click="adding = true"><UserPlus />{{ $t('health.patient.new') }}</Button>
    </div>
    <FolderTabs v-model="group" :items="tabs">
      <DataTable
        :columns="columns"
        :data="rows"
        :page-count="pageCount"
        :page-index="pageIndex"
        :initial-filter="search"
        @update:global-filter="search = $event"
        @update:sorting="sorting = $event"
        @update:pagination="pageIndex = $event.pageIndex"
      />
    </FolderTabs>
    <PatientSheet v-model:open="adding" :initial="null" @save="add" />
  </div>
</template>
