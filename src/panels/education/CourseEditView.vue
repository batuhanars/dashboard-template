<script setup lang="ts">
import { BookX } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import CourseForm from './components/CourseForm.vue'
import type { CourseDraft } from './courses'
import { useEducationStore } from './store'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useEducationStore()

const id = computed(() => (typeof route.params.id === 'string' ? route.params.id : null))
const course = computed(() => (id.value ? store.findCourse(id.value) : undefined))
const draft = computed<CourseDraft | null>(() => {
  if (id.value) return course.value ?? null
  return {
    title: '',
    description: '',
    category: 'software',
    level: 'beginner',
    instructorId: store.instructors[0]?.id ?? '',
    price: 0,
    sections: [],
  }
})

function save(values: CourseDraft) {
  if (id.value) store.updateCourse(id.value, values)
  const saved = id.value ?? store.addCourse(values)
  toast.success(t(id.value ? 'education.toast.saved' : 'education.toast.added'))
  // Kaydedilen formun adresi geçmişte kalmaz: geri tuşu listeye döner
  router.replace({ name: 'education-course', params: { id: saved } })
}

const cancel = () =>
  router.push(
    id.value
      ? { name: 'education-course', params: { id: id.value } }
      : { name: 'education-courses' },
  )
</script>

<template>
  <div v-if="draft" class="space-y-5">
    <header>
      <BackLink to="education-courses">{{ $t('education.course.back') }}</BackLink>
      <h1 class="mt-3 text-xl font-bold tracking-tight">
        {{ $t(id ? 'education.course.edit' : 'education.course.new') }}
      </h1>
      <p class="text-muted-foreground mt-0.5 text-sm">
        {{ course ? course.title : $t('education.form.newDesc') }}
      </p>
    </header>
    <CourseForm :key="id ?? 'new'" :initial="draft" @save="save" @cancel="cancel" />
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="BookX"
      :title="$t('education.course.notFound')"
      :description="$t('education.course.notFoundDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'education-courses' }">{{
          $t('education.course.back')
        }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
