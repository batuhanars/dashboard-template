<script setup lang="ts">
import { Plus, Search } from 'lucide-vue-next'
import ChannelPicker from './components/ChannelPicker.vue'
import OrderCard from './components/OrderCard.vue'
import OrderSheet from './components/OrderSheet.vue'
import { useOrderEditor } from './components/useOrderEditor'
import { SERVED_MINUTES, useOrdersBoard } from './components/useOrdersBoard'

const { search, channel, draggingId, announcement, columns, move, cancel } = useOrdersBoard()
const editor = useOrderEditor()
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('restaurant.nav.orders') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">
          {{ $t('restaurant.board.subtitle', { count: SERVED_MINUTES }) }}
        </p>
      </div>
      <Button @click="editor.create(channel ? { channel } : {})">
        <Plus />{{ $t('restaurant.order.new') }}
      </Button>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      <div class="relative w-full sm:w-64">
        <Search
          class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          v-model="search"
          type="search"
          class="bg-card pl-9"
          :placeholder="$t('restaurant.board.search')"
          :aria-label="$t('restaurant.board.search')"
        />
      </div>
      <ChannelPicker
        v-model="channel"
        clearable
        class="w-full sm:w-auto"
        :label="$t('restaurant.board.filter')"
      />
    </div>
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
          <OrderCard
            :order="card"
            :column="column.id"
            :is-first="isFirst"
            :is-last="isLast"
            @edit="editor.edit(card.id)"
            @cancel="cancel(card)"
            @shift="shift"
            @send="move(card.id, $event, null)"
          />
        </template>
      </KanbanColumn>
    </KanbanBoard>
    <OrderSheet :editor="editor" />
  </div>
</template>
