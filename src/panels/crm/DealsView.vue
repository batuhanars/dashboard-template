<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import DealCard from './components/DealCard.vue'
import DealSheet from './components/DealSheet.vue'
import { useDealEditor } from './components/useDealEditor'
import { WON_DAYS, useDealsBoard } from './components/useDealsBoard'
import type { BoardStage } from './deals'
import { useCrmStore } from './store'

const { reps } = useCrmStore()
const { search, ownerId, draggingId, announcement, columns, move, lose } = useDealsBoard()
const editor = useDealEditor()

const create = (stage?: BoardStage) =>
  editor.create({ ...(stage && { stage }), ...(ownerId.value && { ownerId: ownerId.value }) })
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('crm.nav.deals') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">
          {{ $t('crm.board.subtitle', { count: WON_DAYS }) }}
        </p>
      </div>
      <Button @click="create()"><Plus />{{ $t('crm.form.new') }}</Button>
    </div>
    <KanbanToolbar v-model:search="search" v-model:assignee="ownerId" :people="reps" />
    <KanbanBoard dense :announcement="announcement">
      <KanbanColumn
        v-for="column in columns"
        :key="column.id"
        v-model:dragging-id="draggingId"
        :column="column"
        :cards="column.cards"
        :hint="column.hint"
        @move="move"
      >
        <template #card="{ card, isFirst, isLast, shift }">
          <DealCard
            :deal="card"
            :is-first="isFirst"
            :is-last="isLast"
            @edit="editor.edit(card.id)"
            @shift="shift"
            @send="move(card.id, $event, null)"
            @lose="lose(card, $event)"
          />
        </template>
        <template v-if="column.id !== 'won'" #footer>
          <Button
            variant="ghost"
            size="sm"
            class="text-muted-foreground w-full justify-start"
            @click="create(column.id)"
          >
            <Plus />{{ $t('crm.board.add') }}
          </Button>
        </template>
      </KanbanColumn>
    </KanbanBoard>
    <DealSheet :editor="editor" />
  </div>
</template>
