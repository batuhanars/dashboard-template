<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import ProductEditor from './components/ProductEditor.vue'
import { useProductColumns } from './components/useProductColumns'
import { useProductsPage, type ProductRow } from './components/useProductsPage'
import { PRODUCT_CATEGORIES, type ProductDraft } from './products'
import { useEcommerceStore } from './store'

const { t } = useI18n()
const store = useEcommerceStore()
const { view, category, price, priceBounds, search, sorting, pageIndex, counts, pageCount, rows } =
  useProductsPage()

const open = ref(false)
const editing = ref<ProductRow | null>(null)
const columns = useProductColumns(edit)

const tabs = computed(() =>
  counts.value.map((item) => ({ ...item, label: t(`ecommerce.products.view.${item.value}`) })),
)
const categories = computed(() =>
  PRODUCT_CATEGORIES.map((value) => ({ value, label: t(`ecommerce.category.${value}`) })),
)

function edit(product: ProductRow | null) {
  editing.value = product
  open.value = true
}

function save(draft: ProductDraft) {
  const product = editing.value
  if (product) {
    // Adı değişmeyen örnek ürün iki dilde de çevrilmeye devam eder
    const nameKey = draft.name === product.label ? product.nameKey : undefined
    store.updateProduct(product.id, { ...draft, nameKey })
  } else {
    store.addProduct(draft)
  }
  open.value = false
  toast.success(t(product ? 'ecommerce.products.updated' : 'ecommerce.products.added'))
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('ecommerce.nav.products') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('ecommerce.products.subtitle') }}</p>
      </div>
      <Button @click="edit(null)">
        <Plus />
        {{ $t('ecommerce.products.add') }}
      </Button>
    </div>
    <FolderTabs v-model="view" :items="tabs">
      <DataTable
        :columns="columns"
        :data="rows"
        :page-count="pageCount"
        :page-index="pageIndex"
        :initial-filter="search"
        @update:global-filter="search = $event"
        @update:sorting="sorting = $event"
        @update:pagination="pageIndex = $event.pageIndex"
      >
        <template #toolbar>
          <SearchSelect
            v-model="category"
            :items="categories"
            clearable
            class="w-full sm:ml-auto sm:w-56"
            :placeholder="$t('ecommerce.products.allCategories')"
          />
          <RangeFilter
            v-model="price"
            class="w-full sm:w-52"
            :label="$t('common.price')"
            :bounds="priceBounds"
          />
        </template>
      </DataTable>
    </FolderTabs>

    <Sheet v-model:open="open">
      <SheetContent class="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {{ $t(editing ? 'ecommerce.products.edit' : 'ecommerce.products.add') }}
          </SheetTitle>
          <SheetDescription>
            {{ editing?.sku ?? $t('ecommerce.products.addHint') }}
          </SheetDescription>
        </SheetHeader>
        <ProductEditor
          :initial="editing && { ...editing, name: editing.label }"
          @save="save"
          @cancel="open = false"
        />
      </SheetContent>
    </Sheet>
  </div>
</template>
