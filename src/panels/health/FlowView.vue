<script setup lang="ts">
import { UserPlus } from 'lucide-vue-next'
import CheckInSheet from './components/CheckInSheet.vue'
import { DONE_MINUTES, useFlowBoard } from './components/useFlowBoard'
import VisitCard from './components/VisitCard.vue'
import { useHealthStore } from './store'

const { doctors } = useHealthStore()
const { search, doctorId, draggingId, announcement, columns, move, leave } = useFlowBoard()
const checkingIn = ref(false)
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('health.nav.flow') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">
          {{ $t('health.flow.subtitle', { count: DONE_MINUTES }) }}
        </p>
      </div>
      <Button @click="checkingIn = true"><UserPlus />{{ $t('health.checkIn.title') }}</Button>
    </div>
    <KanbanToolbar v-model:search="search" v-model:assignee="doctorId" :people="doctors" />
    <KanbanBoard :announcement="announcement">
      <KanbanColumn
        v-for="column in columns"
        :key="column.id"
        v-model:dragging-id="draggingId"
        :column="column"
        :cards="column.cards"
        @move="move"
      >
        <template #card="{ card, isFirst, isLast, shift }">
          <VisitCard
            :visit="card"
            :stage="column.id"
            :is-first="isFirst"
            :is-last="isLast"
            @leave="leave(card)"
            @shift="shift"
            @send="move(card.id, $event, null)"
          />
        </template>
      </KanbanColumn>
    </KanbanBoard>
    <CheckInSheet v-model:open="checkingIn" />
  </div>
</template>
