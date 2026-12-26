<script setup lang="ts">
import { Plus, Search } from 'lucide-vue-next'
import RequestDetail from './components/RequestDetail.vue'
import RequestForm from './components/RequestForm.vue'
import RequestList from './components/RequestList.vue'
import ViewingSheet from './components/ViewingSheet.vue'
import { useRequestsPage } from './components/useRequestsPage'
import { useUndoable } from './components/useUndoable'
import { useViewingEditor } from './components/useViewingEditor'
import type { ClientRequest, RequestDraft } from './requests'
import { useRealEstateStore } from './store'

const { t } = useI18n()
const store = useRealEstateStore()
const run = useUndoable()
const viewingEditor = useViewingEditor()
const { filter, search, requests, counts, isPicked, selected, select } = useRequestsPage()

const tabs = computed(() =>
  counts.value.map((item) => ({ ...item, label: t(`realestate.request.tab.${item.value}`) })),
)

const formOpen = ref(false)
const editing = shallowRef<ClientRequest | null>(null)
function openForm(request: ClientRequest | null) {
  editing.value = request
  formOpen.value = true
}
function save(draft: RequestDraft) {
  formOpen.value = false
  const id = editing.value?.id
  let savedId = id
  run(t(`realestate.toast.${id ? 'requestSaved' : 'requestAdded'}`, { name: draft.name }), () => {
    if (id) store.updateRequest(id, draft)
    else savedId = store.addRequest(draft).id
  })
  search.value = ''
  return select(savedId, draft.purpose)
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ $t('realestate.nav.requests') }}</h1>
        <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('realestate.request.subtitle') }}</p>
      </div>
      <Button @click="openForm(null)"><Plus />{{ $t('realestate.request.new') }}</Button>
    </div>
    <FolderTabs v-model="filter" :items="tabs">
      <PanelCard flush>
        <div
          class="grid lg:h-[calc(100svh-15rem)] lg:min-h-[32rem] lg:grid-cols-[20rem_minmax(0,1fr)]"
        >
          <div class="flex min-h-0 flex-col lg:flex lg:border-r" :class="isPicked && 'hidden'">
            <div class="relative border-b p-3">
              <Search
                class="text-muted-foreground pointer-events-none absolute top-1/2 left-6 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                v-model="search"
                type="search"
                class="pl-9"
                :placeholder="$t('realestate.request.search')"
                :aria-label="$t('realestate.request.search')"
              />
            </div>
            <div class="min-h-0 flex-1 overflow-y-auto">
              <RequestList
                :requests="requests"
                :selected-id="selected?.id"
                @select="select($event)"
              />
            </div>
          </div>
          <div class="min-h-0 overflow-y-auto lg:block" :class="!isPicked && 'hidden'">
            <RequestDetail
              v-if="selected"
              :key="selected.id"
              :request="selected"
              @back="select(undefined)"
              @edit="openForm(selected)"
              @plan="
                (listingId, agentId) =>
                  viewingEditor.create({ requestId: selected?.id, listingId, agentId })
              "
            />
          </div>
        </div>
      </PanelCard>
    </FolderTabs>
    <Sheet v-model:open="formOpen">
      <SheetContent class="w-full gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            {{ $t(editing ? 'realestate.request.edit' : 'realestate.request.new') }}
          </SheetTitle>
          <SheetDescription>{{ $t('realestate.request.formDesc') }}</SheetDescription>
        </SheetHeader>
        <RequestForm :initial="editing" @save="save" @cancel="formOpen = false" />
      </SheetContent>
    </Sheet>
    <ViewingSheet :editor="viewingEditor" />
  </div>
</template>
