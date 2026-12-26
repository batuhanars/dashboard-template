<script setup lang="ts">
import { Plus, Search, SearchX } from 'lucide-vue-next'
import ListingCard from './components/ListingCard.vue'
import ListingSheet from './components/ListingSheet.vue'
import { useChoices } from './components/useChoices'
import { SORTS, useListingsPage } from './components/useListingsPage'

const { t } = useI18n()
const page = useListingsPage()
const { filter, kind, district, price, priceBounds, sort, search } = page
const { counts, listings, remaining } = page
const { kinds, districts } = useChoices()
const creating = ref(false)

const tabs = computed(() =>
  counts.value.map((item) => ({ ...item, label: t(`realestate.tab.${item.value}`) })),
)
const selects = computed(() => [
  {
    key: 'kind',
    model: kind,
    label: t('realestate.form.kind'),
    items: [{ value: 'all', label: t('realestate.listing.allKinds') }, ...kinds.value],
  },
  {
    key: 'district',
    model: district,
    label: t('realestate.form.district'),
    items: [{ value: 'all', label: t('realestate.listing.allDistricts') }, ...districts.value],
  },
])
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('realestate.nav.listings') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('realestate.listing.subtitle') }}</p>
      </div>
      <Button @click="creating = true"><Plus />{{ $t('realestate.listing.new') }}</Button>
    </div>
    <FolderTabs v-model="filter" :items="tabs">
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
              :placeholder="$t('realestate.listing.search')"
              :aria-label="$t('realestate.listing.search')"
            />
          </div>
          <Select
            v-for="item in selects"
            :key="item.key"
            :model-value="item.model.value"
            @update:model-value="item.model.value = $event as never"
          >
            <SelectTrigger class="min-w-0 flex-1 sm:w-40 sm:flex-none" :aria-label="item.label">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in item.items" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
          <RangeFilter
            v-model="price"
            class="w-full sm:w-64"
            :label="$t('common.price')"
            :bounds="priceBounds"
          />
          <Select v-model="sort">
            <SelectTrigger
              class="w-full sm:ml-auto sm:w-44"
              :aria-label="$t('realestate.listing.sortBy')"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="item in SORTS" :key="item" :value="item">
                {{ $t(`realestate.sort.${item}`) }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <template v-if="listings.length">
          <div class="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            <ListingCard v-for="listing in listings" :key="listing.id" :listing="listing" />
          </div>
          <div v-if="remaining" class="flex justify-center pb-4">
            <Button variant="outline" @click="page.showMore">
              {{ $t('realestate.listing.more', { count: remaining }) }}
            </Button>
          </div>
        </template>
        <EmptyState v-else :icon="SearchX" :title="$t('realestate.listing.noResults')">
          <Button variant="outline" size="sm" @click="page.clear">
            {{ $t('realestate.listing.clearFilters') }}
          </Button>
        </EmptyState>
      </PanelCard>
    </FolderTabs>
    <ListingSheet v-model:open="creating" />
  </div>
</template>
