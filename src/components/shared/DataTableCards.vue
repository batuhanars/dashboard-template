<script setup lang="ts" generic="TData extends object">
import type { Table } from '@tanstack/vue-table'
import { FlexRender } from '@tanstack/vue-table'
import { ArrowDown, ArrowUp } from 'lucide-vue-next'

const SELECT = 'select'
const ACTIONS = 'actions'
const NO_SORT = 'none'

/**
 * DataTable'ın telefondaki hâli: her satır bir kart olur. İlk sütun kartın başlığı, `actions`
 * sütunu sağ üst köşesi, kalanlar "ad: değer" satırlarıdır.
 */
const props = defineProps<{ table: Table<TData> }>()

const headers = computed(() => props.table.getFlatHeaders())
const headerOf = (columnId: string) => headers.value.find(({ column }) => column.id === columnId)
const selectHeader = computed(() => headerOf(SELECT))
const sortable = computed(() => headers.value.filter(({ column }) => column.getCanSort()))

const sort = computed(() => props.table.getState().sorting[0])
const sortId = computed({
  get: () => sort.value?.id ?? NO_SORT,
  set: (id) => props.table.setSorting(id === NO_SORT ? [] : [{ id, desc: false }]),
})
function flip() {
  if (sort.value) props.table.setSorting([{ id: sort.value.id, desc: !sort.value.desc }])
}

const cards = computed(() =>
  props.table.getRowModel().rows.map((row) => {
    const cells = row.getVisibleCells()
    const find = (id: string) => cells.find(({ column }) => column.id === id)
    const [title, ...fields] = cells.filter(({ column }) => ![SELECT, ACTIONS].includes(column.id))
    return { row, select: find(SELECT), actions: find(ACTIONS), title, fields }
  }),
)
</script>

<template>
  <div>
    <div
      v-if="selectHeader || sortable.length"
      class="border-border/40 flex items-center gap-3 border-b bg-black/[0.02] px-4 py-2 dark:bg-white/[0.02]"
    >
      <FlexRender
        v-if="selectHeader"
        :render="selectHeader.column.columnDef.header"
        :props="selectHeader.getContext()"
      />
      <div v-if="sortable.length" class="ml-auto flex items-center gap-1">
        <Select v-model="sortId">
          <SelectTrigger size="sm" class="max-w-48" :aria-label="$t('common.sort.label')">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem :value="NO_SORT">{{ $t('common.sort.none') }}</SelectItem>
            <SelectItem v-for="header in sortable" :key="header.id" :value="header.id">
              <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
            </SelectItem>
          </SelectContent>
        </Select>
        <Button
          v-if="sort"
          variant="ghost"
          size="icon-sm"
          :aria-label="$t(sort.desc ? 'common.sort.desc' : 'common.sort.asc')"
          @click="flip"
        >
          <ArrowDown v-if="sort.desc" /><ArrowUp v-else />
        </Button>
      </div>
    </div>
    <ul class="divide-border/60 divide-y">
      <li
        v-for="{ row, select, actions, title, fields } in cards"
        :key="row.id"
        class="data-[state=selected]:bg-muted px-4 py-3.5 text-sm"
        :data-state="row.getIsSelected() ? 'selected' : undefined"
      >
        <div class="flex items-start gap-3">
          <FlexRender
            v-if="select"
            :render="select.column.columnDef.cell"
            :props="select.getContext()"
          />
          <div v-if="title" class="min-w-0 flex-1">
            <FlexRender :render="title.column.columnDef.cell" :props="title.getContext()" />
          </div>
          <div v-if="actions" class="-mt-1 -mr-1.5 shrink-0">
            <FlexRender :render="actions.column.columnDef.cell" :props="actions.getContext()" />
          </div>
        </div>
        <dl v-if="fields.length" class="mt-3 space-y-2">
          <div
            v-for="cell in fields"
            :key="cell.id"
            class="flex min-h-5 items-center justify-between gap-4"
          >
            <dt class="text-muted-foreground shrink-0 text-xs">
              <FlexRender
                :render="cell.column.columnDef.header"
                :props="headerOf(cell.column.id)!.getContext()"
              />
            </dt>
            <dd class="min-w-0 text-right">
              <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
            </dd>
          </div>
        </dl>
      </li>
    </ul>
  </div>
</template>
