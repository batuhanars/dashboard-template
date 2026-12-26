<script setup lang="ts">
import { KANBAN_COLUMNS } from '@/lib/kanban'
import KanbanColumn from './components/KanbanColumn.vue'
import KanbanToolbar from './components/KanbanToolbar.vue'
import UiKitPage from './components/UiKitPage.vue'
import { useKanbanPage } from './components/useKanbanPage'

const page = useKanbanPage()
const { announcement, assignee, draggingId, people, search, titleOf } = page
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitKanban')" :description="$t('uiKit.kanban.description')">
    <div class="space-y-4">
      <KanbanToolbar v-model:search="search" v-model:assignee="assignee" :people="people" />
      <p class="sr-only" aria-live="polite">{{ announcement }}</p>
      <!-- Dar ekranda sütunlar yana kaydırılır -->
      <div
        class="-mx-4 grid snap-x snap-proximity scroll-px-4 auto-cols-[minmax(17rem,1fr)] grid-flow-col items-start gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6"
      >
        <KanbanColumn
          v-for="column in KANBAN_COLUMNS"
          :key="column.id"
          v-model:dragging-id="draggingId"
          :column="column"
          :cards="page.cardsOf(column.id)"
          :title-of="titleOf"
          @add="page.add(column.id, $event)"
          @move="page.move"
          @remove="page.remove"
        />
      </div>
    </div>
  </UiKitPage>
</template>
