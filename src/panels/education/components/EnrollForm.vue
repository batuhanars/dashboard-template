<script setup lang="ts">
import { decimalText, parseDecimal } from '@/lib/decimal'
import { formatCurrency, formatDecimal } from '@/lib/format'
import type { CourseSummary } from '../courses'

const props = defineProps<{ courses: readonly CourseSummary[] }>()
const emit = defineEmits<{ save: [course: CourseSummary, paid: number]; cancel: [] }>()

const { t } = useI18n()
const courseId = ref<string | null>(null)
const paidText = ref('')
const submitted = ref(false)

const items = computed(() =>
  props.courses.map(({ id, title, instructor }) => ({
    value: id,
    label: title,
    hint: instructor.name,
  })),
)
const course = computed(() => props.courses.find(({ id }) => id === courseId.value))
// Kurs seçilince ücreti yazılır; indirim için değiştirilebilir
watch(course, (value) => (paidText.value = value ? decimalText(value.price) : ''))

const paid = computed(() => parseDecimal(paidText.value))
const errors = computed(() => ({
  course: submitted.value && !course.value ? t('validation.required') : '',
  paid:
    submitted.value && course.value && paid.value === null ? t('education.enroll.invalidPaid') : '',
}))

function submit() {
  submitted.value = true
  if (course.value && paid.value !== null) emit('save', course.value, paid.value)
}
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit.prevent="submit">
    <div class="space-y-4 px-4 pb-2">
      <div class="space-y-1.5">
        <Label for="enroll-course">{{ $t('education.enroll.course') }}</Label>
        <SearchSelect
          id="enroll-course"
          v-model="courseId"
          :items="items"
          :invalid="!!errors.course"
          :placeholder="$t('education.enroll.coursePlaceholder')"
        />
        <p v-if="errors.course" class="text-destructive text-xs">{{ errors.course }}</p>
      </div>
      <div v-if="course" class="space-y-1.5">
        <Label for="enroll-paid">{{ $t('education.enroll.paid') }}</Label>
        <Input
          id="enroll-paid"
          v-model="paidText"
          inputmode="decimal"
          :placeholder="formatDecimal(0, 2)"
          :aria-invalid="!!errors.paid"
        />
        <p v-if="errors.paid" class="text-destructive text-xs">{{ errors.paid }}</p>
        <p v-else class="text-muted-foreground text-xs">
          {{
            $t('education.enroll.paidHint', {
              price: course.price ? formatCurrency(course.price) : $t('education.course.free'),
            })
          }}
        </p>
      </div>
    </div>
    <div class="flex justify-end gap-2 p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">{{ $t('education.enroll.submit') }}</Button>
    </div>
  </form>
</template>
