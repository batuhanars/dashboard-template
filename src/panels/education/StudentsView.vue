<script setup lang="ts">
import { BellRing, BookOpen, CalendarCheck, CirclePause, Plus, Users } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { formatNumber } from '@/lib/format'
import StudentSheet from './components/StudentSheet.vue'
import { useEnrollmentActions } from './components/useEnrollmentActions'
import { useStudentColumns } from './components/useStudentColumns'
import { useStudentsPage } from './components/useStudentsPage'
import { enrollmentState } from './enrollments'
import { useEducationStore } from './store'
import type { StudentDraft, StudentSummary } from './students'

const { t } = useI18n()
const router = useRouter()
const store = useEducationStore()
const { state, search, sorting, pageIndex, counts, kpis, pageCount, rows } = useStudentsPage()
const { remind } = useEnrollmentActions()
const columns = useStudentColumns()
const adding = ref(false)

const tabs = computed(() =>
  counts.value.map((item) => ({
    ...item,
    label: item.value === 'all' ? t('common.all') : t(`education.studentState.${item.value}`),
  })),
)
const cards = computed(() => [
  { key: 'total', icon: Users, value: kpis.value.total },
  { key: 'active', icon: CalendarCheck, value: kpis.value.active },
  { key: 'idle', icon: CirclePause, value: kpis.value.idle },
  { key: 'average', icon: BookOpen, value: kpis.value.average },
])
const formatShort = (value: number) => formatNumber(Math.round(value * 10) / 10)

const selected = shallowRef<StudentSummary[]>([])
/** Seçilenlerden ara vermiş olanlar; hatırlatma yalnızca onlara gider. */
const idle = computed(() => selected.value.filter((student) => student.state === 'idle'))

function remindSelected() {
  const [first] = idle.value
  if (!first) return
  const ids = idle.value.flatMap(({ enrollments }) =>
    enrollments.filter((item) => enrollmentState(item, store.today) === 'idle').map(({ id }) => id),
  )
  remind(ids, idle.value.length === 1 ? first.name : idle.value.length)
}

function add(draft: StudentDraft) {
  const id = store.addStudent(draft)
  adding.value = false
  toast.success(t('education.toast.studentAdded'))
  router.push({ name: 'education-student', params: { id } })
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('education.nav.students') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('education.student.subtitle') }}</p>
      </div>
      <Button @click="adding = true"><Plus />{{ $t('education.student.new') }}</Button>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        v-for="card in cards"
        :key="card.key"
        :label="$t(`education.student.kpi.${card.key}`)"
        :value="card.value"
        :format="formatShort"
        :icon="card.icon"
      />
    </div>
    <FolderTabs v-model="state" :items="tabs">
      <DataTable
        enable-row-selection
        :columns="columns"
        :data="rows"
        :page-count="pageCount"
        :page-index="pageIndex"
        :initial-filter="search"
        @row-selection-change="selected = $event"
        @update:global-filter="search = $event"
        @update:sorting="sorting = $event"
        @update:pagination="pageIndex = $event.pageIndex"
      >
        <template #toolbar>
          <Button v-if="idle.length" size="sm" @click="remindSelected">
            <BellRing />{{ $t('education.student.remindSelected', { count: idle.length }) }}
          </Button>
        </template>
      </DataTable>
    </FolderTabs>
    <StudentSheet v-model:open="adding" :initial="null" @save="add" />
  </div>
</template>
