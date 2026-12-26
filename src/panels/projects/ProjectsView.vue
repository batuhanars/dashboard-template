<script setup lang="ts">
import { ChartGantt, LayoutGrid, Plus, Search, SearchX } from 'lucide-vue-next'
import PhaseSheet from './components/PhaseSheet.vue'
import ProjectCard from './components/ProjectCard.vue'
import ProjectSheet from './components/ProjectSheet.vue'
import ProjectTimeline from './components/ProjectTimeline.vue'
import { usePhaseEditor } from './components/usePhaseEditor'
import { VIEWS, useProjectsPage } from './components/useProjectsPage'

const { t } = useI18n()
const { filter, view, search, projects, rows, counts } = useProjectsPage()
const phaseEditor = usePhaseEditor()
const creating = ref(false)

const viewIcon = { cards: LayoutGrid, timeline: ChartGantt }
const tabs = computed(() =>
  counts.value.map((item) => ({ ...item, label: t(`projects.status.${item.value}`) })),
)
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('projects.nav.list') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('projects.list.subtitle') }}</p>
      </div>
      <Button @click="creating = true"><Plus />{{ $t('projects.edit.new') }}</Button>
    </div>
    <FolderTabs v-model="filter" :items="tabs">
      <PanelCard flush class="overflow-hidden">
        <div class="flex flex-wrap items-center gap-3 border-b px-4 py-3">
          <div class="relative min-w-0 flex-1 sm:max-w-64">
            <Search
              class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              v-model="search"
              type="search"
              class="pl-9"
              :placeholder="$t('projects.list.search')"
              :aria-label="$t('projects.list.search')"
            />
          </div>
          <div
            class="relative ml-auto flex gap-1"
            role="group"
            :aria-label="$t('projects.list.view')"
          >
            <ActiveIndicator class="bg-secondary dark:bg-secondary border-0 shadow-none" />
            <Button
              v-for="item in VIEWS"
              :key="item"
              variant="ghost"
              class="relative"
              :aria-pressed="view === item"
              :aria-label="$t(`projects.list.${item}`)"
              @click="view = item"
            >
              <component :is="viewIcon[item]" />
              <span class="max-sm:hidden">{{ $t(`projects.list.${item}`) }}</span>
            </Button>
          </div>
        </div>
        <EmptyState v-if="!projects.length" :icon="SearchX" :title="$t('projects.list.empty')" />
        <ProjectTimeline
          v-else-if="view === 'timeline'"
          :key="filter"
          :rows="rows"
          @select="(row, bar) => phaseEditor.edit(row.id, bar.phase)"
        />
        <div v-else class="grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-3">
          <ProjectCard v-for="project in projects" :key="project.id" :project="project" />
        </div>
      </PanelCard>
    </FolderTabs>
    <ProjectSheet v-model:open="creating" />
    <PhaseSheet :editor="phaseEditor" />
  </div>
</template>
