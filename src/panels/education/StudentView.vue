<script setup lang="ts">
import {
  BookOpen,
  CircleCheckBig,
  Coins,
  Mail,
  Pencil,
  Phone,
  Plus,
  Star,
  UserX,
} from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { formatCurrency, formatNumber } from '@/lib/format'
import EnrollForm from './components/EnrollForm.vue'
import ReviewList from './components/ReviewList.vue'
import StudentAssignments from './components/StudentAssignments.vue'
import StudentCourses from './components/StudentCourses.vue'
import StudentSheet from './components/StudentSheet.vue'
import { useEnrollmentActions } from './components/useEnrollmentActions'
import type { CourseSummary } from './courses'
import { useEducationStore } from './store'
import { studentTone, type StudentDraft } from './students'

const { t } = useI18n()
const route = useRoute()
const store = useEducationStore()
const { enroll } = useEnrollmentActions()
const editing = ref(false)
const enrolling = ref(false)

const student = computed(() => store.findStudent(String(route.params.id)))
const submissions = computed(() =>
  store.submissionSummaries.filter(({ studentId }) => studentId === student.value?.id),
)
const averageScore = computed(() => {
  const scores = submissions.value.flatMap(({ score }) => score ?? [])
  return scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null
})
const reviews = computed(() =>
  (student.value?.enrollments ?? []).flatMap(({ id, courseId, review }) =>
    review ? [{ ...review, id, course: store.findCourse(courseId) }] : [],
  ),
)
/** Yayında olup öğrencinin henüz yazılmadığı kurslar */
const openCourses = computed(() =>
  store.summaries.filter(
    ({ id, status }) =>
      status === 'published' && !student.value?.enrollments.some(({ courseId }) => courseId === id),
  ),
)
const contact = computed(() => {
  if (!student.value) return []
  const { email, phone } = student.value
  return [
    { key: 'email', icon: Mail, text: email, href: `mailto:${email}` },
    ...(phone
      ? [{ key: 'phone', icon: Phone, text: phone, href: `tel:${phone.replace(/\s/g, '')}` }]
      : []),
  ].map((item) => ({ ...item, label: t(`education.student.${item.key}`) }))
})
const formatWhole = (value: number) => formatNumber(Math.round(value))
const formatMoney = (value: number) => formatCurrency(Math.round(value))

function save(draft: StudentDraft) {
  if (!student.value) return
  store.updateStudent(student.value.id, draft)
  editing.value = false
  toast.success(t('education.toast.studentSaved'))
}
function addCourse(course: CourseSummary, paid: number) {
  if (!student.value) return
  enroll(student.value.id, course, paid)
  enrolling.value = false
}
</script>

<template>
  <div v-if="student" :key="student.id" class="space-y-5">
    <header>
      <BackLink to="education-students">{{ $t('education.student.back') }}</BackLink>
      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div class="flex flex-wrap items-center gap-2.5">
            <h1 class="text-xl font-bold tracking-tight">{{ student.name }}</h1>
            <StatusBadge :tone="studentTone[student.state]">
              {{ $t(`education.studentState.${student.state}`) }}
            </StatusBadge>
          </div>
          <p class="text-muted-foreground mt-0.5 text-sm">{{ student.email }}</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <Button variant="outline" @click="editing = true">
            <Pencil />{{ $t('education.action.edit') }}
          </Button>
          <!-- Kapalı düğme fareyi görmez; ipucu dıştaki öğede durur -->
          <span
            class="inline-flex"
            :data-tip="openCourses.length ? undefined : $t('education.enroll.all')"
          >
            <Button :disabled="!openCourses.length" @click="enrolling = true">
              <Plus />{{ $t('education.enroll.title') }}
            </Button>
          </span>
        </div>
      </div>
    </header>
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        :label="$t('education.student.courseCount')"
        :value="student.enrollments.length"
        :icon="BookOpen"
      />
      <StatCard
        :label="$t('education.student.completed')"
        :value="student.completedCount"
        :icon="CircleCheckBig"
      />
      <StatCard
        :label="$t('education.student.averageScore')"
        :value="averageScore ?? '—'"
        :format="formatWhole"
        :icon="Star"
      />
      <StatCard
        :label="$t('education.student.paid')"
        :value="student.paid"
        :format="formatMoney"
        :icon="Coins"
      />
    </div>
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="min-w-0 space-y-5">
        <StudentCourses :student="student" />
        <StudentAssignments :items="submissions" />
      </div>
      <div class="space-y-5">
        <PanelCard :title="$t('education.student.contact')">
          <DetailList :items="contact" />
        </PanelCard>
        <PanelCard v-if="reviews.length" :title="$t('education.student.reviews')" flush>
          <ReviewList :items="reviews" />
        </PanelCard>
      </div>
    </div>
    <StudentSheet v-model:open="editing" :initial="student" @save="save" />
    <Sheet v-model:open="enrolling">
      <SheetContent class="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{{ $t('education.enroll.title') }}</SheetTitle>
          <SheetDescription>{{ $t('education.enroll.desc') }}</SheetDescription>
        </SheetHeader>
        <EnrollForm :courses="openCourses" @save="addCourse" @cancel="enrolling = false" />
      </SheetContent>
    </Sheet>
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="UserX"
      :title="$t('education.student.notFound')"
      :description="$t('education.student.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'education-students' }">{{
          $t('education.student.back')
        }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
