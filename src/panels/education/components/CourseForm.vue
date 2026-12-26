<script setup lang="ts">
import { formatDecimal } from '@/lib/format'
import { CATEGORIES, LEVELS, type CourseDraft } from '../courses'
import { useEducationStore } from '../store'
import CoursePlanEditor from './CoursePlanEditor.vue'
import { useCourseForm } from './useCourseForm'
import { useDuration } from './useDuration'

const props = defineProps<{ initial: CourseDraft }>()
const emit = defineEmits<{ save: [draft: CourseDraft]; cancel: [] }>()

const store = useEducationStore()
const formatDuration = useDuration()
const form = useCourseForm(props.initial, (draft) => emit('save', draft))
const { errors, totals } = form
const { title, description, category, level, instructorId, price } = form.fields
</script>

<template>
  <form
    class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]"
    novalidate
    @submit.prevent="form.submit"
  >
    <div class="min-w-0 space-y-5">
      <PanelCard :title="$t('education.course.details')" content-class="space-y-4">
        <div class="space-y-1.5">
          <Label for="course-title">{{ $t('education.field.title') }}</Label>
          <Input id="course-title" v-model="title" :aria-invalid="!!errors.title" />
          <p v-if="errors.title" class="text-destructive text-xs">{{ errors.title }}</p>
        </div>
        <div class="space-y-1.5">
          <Label for="course-description">{{ $t('education.field.description') }}</Label>
          <TextArea
            id="course-description"
            v-model="description"
            rows="3"
            :placeholder="$t('education.form.descriptionPlaceholder')"
          />
        </div>
        <div class="grid items-start gap-4 sm:grid-cols-2">
          <div class="space-y-1.5">
            <Label for="course-category">{{ $t('education.field.category') }}</Label>
            <Select v-model="category">
              <SelectTrigger id="course-category" class="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in CATEGORIES" :key="item" :value="item">
                  {{ $t(`education.category.${item}`) }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-1.5">
            <Label for="course-level">{{ $t('education.field.level') }}</Label>
            <Select v-model="level">
              <SelectTrigger id="course-level" class="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in LEVELS" :key="item" :value="item">
                  {{ $t(`education.level.${item}`) }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-1.5">
            <Label for="course-instructor">{{ $t('education.field.instructor') }}</Label>
            <Select v-model="instructorId">
              <SelectTrigger id="course-instructor" class="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in store.instructors" :key="item.id" :value="item.id">
                  {{ item.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-1.5">
            <Label for="course-price">{{ $t('education.form.price') }}</Label>
            <Input
              id="course-price"
              v-model="price"
              inputmode="decimal"
              :placeholder="formatDecimal(0, 2)"
              :aria-invalid="!!errors.price"
            />
            <p v-if="errors.price" class="text-destructive text-xs">{{ errors.price }}</p>
            <p v-else class="text-muted-foreground text-xs">{{ $t('education.form.priceHint') }}</p>
          </div>
        </div>
      </PanelCard>
      <CoursePlanEditor :form="form" />
    </div>
    <PanelCard :title="$t('education.form.summary')" class="lg:sticky lg:top-5">
      <dl class="space-y-2 text-sm tabular-nums">
        <div class="flex justify-between gap-3">
          <dt class="text-muted-foreground">{{ $t('education.form.sections') }}</dt>
          <dd class="font-medium">{{ totals.sections }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt class="text-muted-foreground">{{ $t('education.field.lessons') }}</dt>
          <dd class="font-medium">{{ totals.lessons }}</dd>
        </div>
        <div class="flex justify-between gap-3">
          <dt class="text-muted-foreground">{{ $t('education.field.duration') }}</dt>
          <dd class="font-medium">{{ formatDuration(totals.minutes) }}</dd>
        </div>
      </dl>
      <div class="mt-5 grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" @click="emit('cancel')">
          {{ $t('common.cancel') }}
        </Button>
        <Button type="submit">{{ $t('common.save') }}</Button>
      </div>
    </PanelCard>
  </form>
</template>
