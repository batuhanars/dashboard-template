<script setup lang="ts">
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-vue-next'
import { LESSON_TYPES } from '../courses'
import type { CourseForm } from './useCourseForm'

/** Bölümler ve dersler: eklenir, silinir, sırası değiştirilir. */
const props = defineProps<{ form: CourseForm }>()
const { sections, plan, errors, isMissing, isBadMinutes } = props.form
</script>

<template>
  <PanelCard
    :title="$t('education.course.curriculum')"
    :subtitle="$t('education.form.planDesc')"
    content-class="space-y-4"
  >
    <fieldset
      v-for="(section, s) in sections"
      :key="section.id"
      class="bg-muted/30 min-w-0 rounded-lg border p-2 sm:p-3"
      :aria-label="$t('education.form.sectionNo', { no: s + 1 })"
    >
      <div class="flex items-center gap-1">
        <Input
          v-model="section.title"
          class="bg-card mr-1 font-medium"
          :placeholder="$t('education.form.sectionTitle')"
          :aria-label="$t('education.form.sectionTitle')"
          :aria-invalid="isMissing(section.title)"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          :disabled="s === 0"
          :aria-label="$t('education.form.sectionUp')"
          @click="plan.moveSection(s, -1)"
        >
          <ArrowUp />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          :disabled="s === sections.length - 1"
          :aria-label="$t('education.form.sectionDown')"
          @click="plan.moveSection(s, 1)"
        >
          <ArrowDown />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          :disabled="sections.length === 1"
          :aria-label="$t('education.form.removeSection')"
          @click="plan.removeSection(section.id)"
        >
          <Trash2 />
        </Button>
      </div>
      <ul class="mt-3 space-y-3 sm:space-y-2">
        <li
          v-for="(lesson, i) in section.lessons"
          :key="lesson.id"
          class="flex flex-wrap items-center gap-y-1 sm:flex-nowrap sm:gap-x-1"
        >
          <span class="text-muted-foreground w-5 shrink-0 text-right text-xs tabular-nums">
            {{ i + 1 }}
          </span>
          <Input
            v-model="lesson.title"
            class="bg-card ml-1 min-w-0 flex-1 basis-3/4 sm:basis-0"
            :placeholder="$t('education.form.lessonTitle')"
            :aria-label="$t('education.form.lessonTitle')"
            :aria-invalid="isMissing(lesson.title)"
          />
          <Select v-model="lesson.type">
            <SelectTrigger
              class="bg-card ml-6 w-24 shrink-0 gap-1 px-2 sm:ml-1 sm:w-28 sm:px-3"
              :aria-label="$t('education.form.lessonType')"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="type in LESSON_TYPES" :key="type" :value="type">
                {{ $t(`education.lessonType.${type}`) }}
              </SelectItem>
            </SelectContent>
          </Select>
          <div class="relative ml-1 w-16 shrink-0 sm:w-20">
            <Input
              v-model="lesson.minutes"
              inputmode="numeric"
              class="bg-card pr-9 pl-1 text-right tabular-nums"
              :aria-label="$t('education.form.lessonMinutes')"
              :aria-invalid="isBadMinutes(lesson.minutes)"
            />
            <span
              class="text-muted-foreground pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs"
              aria-hidden="true"
            >
              {{ $t('education.form.minuteUnit') }}
            </span>
          </div>
          <div class="ml-auto flex shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              class="size-7 sm:size-8"
              :disabled="i === 0"
              :aria-label="$t('education.form.lessonUp')"
              @click="plan.moveLesson(section.id, i, -1)"
            >
              <ArrowUp />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              class="size-7 sm:size-8"
              :disabled="i === section.lessons.length - 1"
              :aria-label="$t('education.form.lessonDown')"
              @click="plan.moveLesson(section.id, i, 1)"
            >
              <ArrowDown />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              class="size-7 sm:size-8"
              :disabled="section.lessons.length === 1"
              :aria-label="$t('education.form.removeLesson')"
              @click="plan.removeLesson(section.id, lesson.id)"
            >
              <Trash2 />
            </Button>
          </div>
        </li>
      </ul>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        class="mt-2"
        @click="plan.addLesson(section.id)"
      >
        <Plus />{{ $t('education.form.addLesson') }}
      </Button>
    </fieldset>
    <p v-if="errors.plan" class="text-destructive text-xs" role="alert">{{ errors.plan }}</p>
    <Button type="button" variant="outline" size="sm" @click="plan.addSection">
      <Plus />{{ $t('education.form.addSection') }}
    </Button>
  </PanelCard>
</template>
