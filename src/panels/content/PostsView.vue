<script setup lang="ts">
import { FileText, Plus, Send, Trash2 } from 'lucide-vue-next'
import PageHeading from './components/PageHeading.vue'
import { usePostActions } from './components/usePostActions'
import { usePostColumns } from './components/usePostColumns'
import { usePostsPage } from './components/usePostsPage'
import { CATEGORIES, type PostRow } from './posts'
import { useContentStore } from './store'

const { t } = useI18n()
const store = useContentStore()
const columns = usePostColumns()
const { setState, remove } = usePostActions()
const { tab, category, author, search, sorting, pageIndex, counts, pageCount, rows } =
  usePostsPage()

const tabs = computed(() =>
  counts.value.map((item) => ({
    ...item,
    label: t(item.value === 'all' ? 'common.all' : `editor.status.${item.value}`),
  })),
)
const categories = computed(() =>
  CATEGORIES.map((value) => ({ value, label: t(`content.category.${value}`) })),
)
const authors = store.authors.map(({ id, name }) => ({ value: id, label: name }))

const selected = shallowRef<PostRow[]>([])
const selectedIds = computed(() => selected.value.map(({ id }) => id))
</script>

<template>
  <div class="space-y-5">
    <PageHeading :title="$t('content.nav.posts')" :subtitle="$t('content.posts.subtitle')">
      <Button as-child>
        <RouterLink :to="{ name: 'content-post-new' }">
          <Plus />{{ $t('content.posts.new') }}
        </RouterLink>
      </Button>
    </PageHeading>
    <FolderTabs v-model="tab" :items="tabs">
      <DataTable
        :columns="columns"
        :data="rows"
        :page-count="pageCount"
        :page-index="pageIndex"
        :initial-filter="search"
        enable-row-selection
        @row-selection-change="selected = $event"
        @update:global-filter="search = $event"
        @update:sorting="sorting = $event"
        @update:pagination="pageIndex = $event.pageIndex"
      >
        <template #toolbar>
          <div v-if="selected.length" class="flex flex-wrap items-center gap-2 sm:ml-auto">
            <span class="text-muted-foreground text-sm" role="status">
              {{ $t('content.posts.selected', selected.length) }}
            </span>
            <Button size="sm" variant="outline" @click="setState(selectedIds, 'published')">
              <Send />{{ $t('editor.publish.publish') }}
            </Button>
            <Button size="sm" variant="outline" @click="setState(selectedIds, 'draft')">
              <FileText />{{ $t('editor.publish.unpublish') }}
            </Button>
            <Button
              size="sm"
              variant="outline"
              class="text-destructive"
              @click="remove(selectedIds)"
            >
              <Trash2 />{{ $t('common.delete') }}
            </Button>
          </div>
          <template v-else>
            <SearchSelect
              v-model="category"
              :items="categories"
              clearable
              class="w-full sm:ml-auto sm:w-48"
              :placeholder="$t('content.posts.allCategories')"
            />
            <SearchSelect
              v-model="author"
              :items="authors"
              clearable
              class="w-full sm:w-48"
              :placeholder="$t('content.posts.allAuthors')"
            />
          </template>
        </template>
      </DataTable>
    </FolderTabs>
  </div>
</template>
