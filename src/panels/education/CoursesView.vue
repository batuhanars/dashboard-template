<script setup lang="ts">
import { Plus, Search, SearchX } from 'lucide-vue-next'
import CourseCard from './components/CourseCard.vue'
import { SORTS, useCoursesPage } from './components/useCoursesPage'
import { CATEGORIES } from './courses'

const { t } = useI18n()
const { status, category, sort, search, counts, courses, clear } = useCoursesPage()

const tabs = computed(() =>
  counts.value.map((item) => ({
    ...item,
    label: item.value === 'all' ? t('common.all') : t(`education.status.${item.value}`),
  })),
)
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('education.nav.courses') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('education.course.subtitle') }}</p>
      </div>
      <Button as-child>
        <RouterLink :to="{ name: 'education-course-new' }">
          <Plus />{{ $t('education.course.new') }}
        </RouterLink>
      </Button>
    </div>
    <FolderTabs v-model="status" :items="tabs">
      <PanelCard flush>
        <div class="flex flex-wrap items-center gap-2 border-b px-4 py-3">
          <div class="relative w-full sm:w-64">
            <Search
              class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              v-model="search"
              type="search"
              class="pl-9"
              :placeholder="$t('education.course.search')"
              :aria-label="$t('education.course.search')"
            />
          </div>
          <Select v-model="category">
            <SelectTrigger
              class="min-w-0 flex-1 sm:w-44 sm:flex-none"
              :aria-label="$t('education.field.category')"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{{ $t('education.course.allCategories') }}</SelectItem>
              <SelectItem v-for="item in CATEGORIES" :key="item" :value="item">
                {{ $t(`education.category.${item}`) }}
              </SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="sort">
            <SelectTrigger
              class="min-w-0 flex-1 sm:ml-auto sm:w-44 sm:flex-none"
              :aria-label="$t('education.course.sortBy')"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="item in SORTS" :key="item" :value="item">
                {{ $t(`education.sort.${item}`) }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div
          v-if="courses.length"
          class="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
        >
          <CourseCard v-for="course in courses" :key="course.id" :course="course" />
        </div>
        <EmptyState
          v-else
          :icon="SearchX"
          :title="$t('education.course.noResults')"
          :description="$t('education.course.noResultsDesc')"
        >
          <Button variant="outline" size="sm" @click="clear">
            {{ $t('education.course.clearFilters') }}
          </Button>
        </EmptyState>
      </PanelCard>
    </FolderTabs>
  </div>
</template>
