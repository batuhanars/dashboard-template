<script setup lang="ts">
import { useLabColumns } from './components/useLabColumns'
import { useLabsPage } from './components/useLabsPage'
import { LAB_PANELS } from './labs'

const { t } = useI18n()
const { state, panel, search, sorting, pageIndex, counts, pageCount, rows } = useLabsPage()
const columns = useLabColumns()

const tabs = computed(() =>
  counts.value.map((item) => ({
    ...item,
    label: item.value === 'all' ? t('common.all') : t(`health.labFilter.${item.value}`),
  })),
)
const panels = computed(() => [
  { value: 'all' as const, label: t('health.lab.anyPanel') },
  ...LAB_PANELS.map((value) => ({ value, label: t(`health.panel.${value}`) })),
])
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('health.nav.labs') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('health.lab.subtitle') }}</p>
      </div>
      <Select v-model="panel">
        <SelectTrigger class="bg-card w-full sm:w-52" :aria-label="$t('health.field.panel')">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="item in panels" :key="item.value" :value="item.value">
            {{ item.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
    <FolderTabs v-model="state" :items="tabs">
      <DataTable
        :columns="columns"
        :data="rows"
        :page-count="pageCount"
        :page-index="pageIndex"
        :initial-filter="search"
        @update:global-filter="search = $event"
        @update:sorting="sorting = $event"
        @update:pagination="pageIndex = $event.pageIndex"
      />
    </FolderTabs>
  </div>
</template>
