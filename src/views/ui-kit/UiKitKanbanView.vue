<script setup lang="ts">
import { KANBAN_COLUMNS } from '@/lib/kanban'
import KanbanAdd from './components/KanbanAdd.vue'
import KanbanCard from './components/KanbanCard.vue'
import UiKitPage from './components/UiKitPage.vue'
import { useKanbanPage } from './components/useKanbanPage'

const { t } = useI18n()
const page = useKanbanPage()
const { announcement, assignee, draggingId, people, search, titleOf } = page

const columns = computed(() =>
  KANBAN_COLUMNS.map((column) => ({ ...column, label: t(`uiKit.kanban.column.${column.id}`) })),
)
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitKanban')" :description="$t('uiKit.kanban.description')">
    <div class="space-y-4">
      <KanbanToolbar v-model:search="search" v-model:assignee="assignee" :people="people" />
      <KanbanBoard :announcement="announcement">
        <KanbanColumn
          v-for="column in columns"
          :key="column.id"
          v-model:dragging-id="draggingId"
          :column="column"
          :cards="page.cardsOf(column.id)"
          @move="page.move"
        >
          <template #card="{ card, isFirst, isLast, shift }">
            <KanbanCard
              :card="card"
              :title="titleOf(card)"
              :is-first="isFirst"
              :is-last="isLast"
              @shift="shift"
              @send="page.move(card.id, $event, null)"
              @remove="page.remove(card.id)"
            />
          </template>
          <template #footer>
            <KanbanAdd @add="page.add(column.id, $event)" />
          </template>
        </KanbanColumn>
      </KanbanBoard>
    </div>
  </UiKitPage>
</template>
