<script setup lang="ts">
import { UserPlus } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import type { ClientDraft } from './clients'
import ClientSheet from './components/ClientSheet.vue'
import { useClientColumns } from './components/useClientColumns'
import { useClientsPage } from './components/useClientsPage'
import { useBookingStore } from './store'

const { t } = useI18n()
const router = useRouter()
const store = useBookingStore()
const { segment, search, sorting, pageIndex, counts, pageCount, rows } = useClientsPage()
const columns = useClientColumns()
const adding = ref(false)

const tabs = computed(() =>
  counts.value.map((item) => ({
    ...item,
    label: item.value === 'all' ? t('common.all') : t(`booking.segment.${item.value}`),
  })),
)

/** Kayıttan sonra danışanın sayfası açılır: sıradaki iş çoğunlukla randevu vermektir. */
function add(draft: ClientDraft) {
  const id = store.addClient(draft)
  adding.value = false
  toast.success(t('booking.toast.clientAdded'))
  router.push({ name: 'booking-client', params: { id } })
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('booking.nav.clients') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('booking.client.subtitle') }}</p>
      </div>
      <Button @click="adding = true"><UserPlus />{{ $t('booking.client.new') }}</Button>
    </div>
    <FolderTabs v-model="segment" :items="tabs">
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
    <ClientSheet v-model:open="adding" :initial="null" @save="add" />
  </div>
</template>
