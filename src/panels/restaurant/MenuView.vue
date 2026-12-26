<script setup lang="ts">
import { BadgePercent, Plus } from 'lucide-vue-next'
import MenuItemForm from './components/MenuItemForm.vue'
import PriceForm from './components/PriceForm.vue'
import { useMenuColumns } from './components/useMenuColumns'
import { useMenuEditor } from './components/useMenuEditor'
import { useMenuPage, type MenuFilter } from './components/useMenuPage'
import { PRICE_STEP } from './menu'

const { t } = useI18n()
const { filter, search, sorting, pageIndex, counts, pageCount, rows } = useMenuPage()
const editor = useMenuEditor()
const { open, editing } = editor
const columns = useMenuColumns(editor)
const pricing = ref(false)

function labelOf(value: MenuFilter): string {
  if (value === 'all') return t('common.all')
  return value === 'soldOut' ? t('restaurant.menuPage.soldOut') : t(`restaurant.category.${value}`)
}
const tabs = computed(() => counts.value.map((item) => ({ ...item, label: labelOf(item.value) })))

function savePrices(prices: Map<string, number>) {
  editor.setPrices(prices)
  pricing.value = false
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('restaurant.nav.menu') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('restaurant.menuPage.subtitle') }}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <Button variant="outline" @click="pricing = true">
          <BadgePercent />{{ $t('restaurant.prices.action') }}
        </Button>
        <Button @click="editor.start(null)"><Plus />{{ $t('restaurant.menuPage.new') }}</Button>
      </div>
    </div>
    <FolderTabs v-model="filter" :items="tabs">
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
    <Sheet v-model:open="open">
      <SheetContent class="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {{ $t(editing ? 'restaurant.menuPage.edit' : 'restaurant.menuPage.new') }}
          </SheetTitle>
          <SheetDescription>{{ $t('restaurant.menuPage.formDesc') }}</SheetDescription>
        </SheetHeader>
        <MenuItemForm
          :initial="editing"
          @save="editor.save"
          @remove="editor.remove"
          @cancel="open = false"
        />
      </SheetContent>
    </Sheet>
    <Sheet v-model:open="pricing">
      <SheetContent class="w-full gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{{ $t('restaurant.prices.action') }}</SheetTitle>
          <SheetDescription>
            {{ $t('restaurant.prices.desc', { step: PRICE_STEP }) }}
          </SheetDescription>
        </SheetHeader>
        <PriceForm @save="savePrices" @cancel="pricing = false" />
      </SheetContent>
    </Sheet>
  </div>
</template>
