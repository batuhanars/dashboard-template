<script setup lang="ts">
import { AlarmClock, CircleCheckBig, Inbox, Star } from 'lucide-vue-next'
import { formatNumber, formatShare } from '@/lib/format'
import { LATE_DAYS } from './assignments'
import SubmissionSheet from './components/SubmissionSheet.vue'
import { useAssignmentsPage } from './components/useAssignmentsPage'
import { useSubmissionColumns } from './components/useSubmissionColumns'
import { useSubmissionReview } from './components/useSubmissionReview'

const { t } = useI18n()
const page = useAssignmentsPage()
const { state, courseId, courses, search, sorting, pageIndex, kpis, pageCount, rows } = page
const reviewer = useSubmissionReview(page.queue)
const columns = useSubmissionColumns(reviewer.start)

const tabs = computed(() =>
  page.counts.value.map((item) => ({
    ...item,
    label: item.value === 'all' ? t('common.all') : t(`education.submissionState.${item.value}`),
  })),
)
const formatWhole = (value: number) => formatNumber(Math.round(value))
/** Seçim kutusu boş değer taşıyamadığı için "bütün kurslar" ayrı bir değerdir. */
const courseFilter = computed({
  get: () => courseId.value || 'all',
  set: (value: string) => (courseId.value = value === 'all' ? '' : value),
})
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ $t('education.nav.assignments') }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('education.assignment.subtitle') }}</p>
    </div>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        :label="$t('education.assignment.kpi.pending')"
        :value="kpis.pending"
        :icon="Inbox"
      />
      <StatCard
        :label="$t('education.assignment.kpi.late', { days: LATE_DAYS })"
        :value="kpis.late"
        :icon="AlarmClock"
      />
      <StatCard
        :label="$t('education.assignment.kpi.average')"
        :value="kpis.average"
        :format="formatWhole"
        :icon="Star"
      />
      <StatCard
        :label="$t('education.assignment.kpi.passed')"
        :value="kpis.passed"
        :format="formatShare"
        :icon="CircleCheckBig"
      />
    </div>
    <FolderTabs v-model="state" :items="tabs">
      <DataTable
        :columns="columns"
        :data="rows"
        :page-count="pageCount"
        :page-index="pageIndex"
        :initial-filter="search"
        @update:global-filter="search = $event"
        @update:sorting="sorting = $event"
        @update:pagination="pageIndex = $event.pageIndex"
      >
        <template #toolbar>
          <Select v-model="courseFilter">
            <SelectTrigger
              class="w-full sm:ml-auto sm:w-64"
              :aria-label="$t('education.enroll.course')"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{{ $t('education.assignment.allCourses') }}</SelectItem>
              <SelectItem v-for="course in courses" :key="course.id" :value="course.id">
                {{ course.title }}
              </SelectItem>
            </SelectContent>
          </Select>
        </template>
      </DataTable>
    </FolderTabs>
    <SubmissionSheet :reviewer="reviewer" />
  </div>
</template>
