<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { formatNumber } from '@/lib/format'
import { provinceName } from '@/lib/turkey-provinces'
import { useBranchColumns } from './components/useBranchColumns'
import { DIRECTIONS, useBranchesPage } from './components/useBranchesPage'

const { t } = useI18n()
const page = useBranchesPage()
const { direction, province, provinces, topProvinces, provinceValues } = page
const { search, sorting, pageIndex, pageCount, rows } = page
const columns = useBranchColumns()

const summary = computed(() => {
  if (!province.value) return t('cargo.branch.mapDesc')
  const index = provinces.value.findIndex(({ id }) => id === province.value)
  const found = provinces.value[index]
  return found
    ? t('cargo.branch.provinceDesc', {
        name: found.name,
        count: formatNumber(found.value),
        rank: index + 1,
      })
    : t('cargo.branch.noBranch')
})
const listTitle = computed(() =>
  province.value
    ? t('cargo.branch.listOf', { name: provinceName(province.value) })
    : t('cargo.branch.list'),
)
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-xl font-bold tracking-tight">{{ $t('cargo.nav.branches') }}</h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('cargo.branch.subtitle') }}</p>
    </div>
    <div class="grid gap-5 xl:grid-cols-3">
      <PanelCard class="xl:col-span-2" :title="$t('cargo.branch.map')" :subtitle="summary">
        <template #actions>
          <Select v-model="direction">
            <SelectTrigger class="w-32" :aria-label="$t('cargo.branch.metric')">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="item in DIRECTIONS" :key="item" :value="item">
                {{ $t(`cargo.branch.${item}`) }}
              </SelectItem>
            </SelectContent>
          </Select>
        </template>
        <TurkeyMap
          v-model:selected="province"
          :values="provinceValues"
          :label="$t('cargo.branch.map')"
        />
      </PanelCard>
      <RankedList
        v-model:selected="province"
        :title="$t('cargo.branch.top')"
        :subtitle="$t('cargo.branch.topDesc')"
        :items="topProvinces"
        :format="formatNumber"
        selectable
      />
    </div>
    <section class="space-y-3">
      <div class="flex min-h-8 flex-wrap items-center justify-between gap-3">
        <h2 class="font-semibold">{{ listTitle }}</h2>
        <Button v-if="province" variant="ghost" size="sm" @click="province = null">
          <X />{{ $t('cargo.branch.clear') }}
        </Button>
      </div>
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
    </section>
  </div>
</template>
