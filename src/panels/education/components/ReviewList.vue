<script setup lang="ts">
import { formatDayMonth } from '@/lib/format'
import RatingStars from './RatingStars.vue'

/** Öğrenci yorumları; `course` verilirse altında kursa bağlantı çizilir. */
defineProps<{
  items: readonly {
    id: string
    rating: number
    comment: string
    date: string
    student?: { name: string }
    course?: { id: string; title: string }
  }[]
}>()
</script>

<template>
  <ul class="divide-border/60 divide-y border-t">
    <li v-for="item in items" :key="item.id" class="px-5 py-3 text-sm">
      <div class="flex items-center gap-3">
        <p v-if="item.student" class="truncate font-medium">{{ item.student?.name }}</p>
        <RatingStars :rating="item.rating" />
        <span class="text-muted-foreground ml-auto shrink-0 text-xs">
          {{ formatDayMonth(item.date) }}
        </span>
      </div>
      <p class="mt-1">{{ item.comment }}</p>
      <RouterLink
        v-if="item.course"
        :to="{ name: 'education-course', params: { id: item.course.id } }"
        class="text-primary mt-1 inline-block text-xs font-medium hover:underline"
      >
        {{ item.course.title }}
      </RouterLink>
    </li>
  </ul>
</template>
