<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import MenuPreview from './components/MenuPreview.vue'
import PageHeading from './components/PageHeading.vue'
import PageRow from './components/PageRow.vue'
import { useUndoable } from './components/useUndoable'
import { pageTree, type SitePage } from './pages'
import { useContentStore } from './store'

const { t } = useI18n()
const store = useContentStore()
const run = useUndoable()

/** Ağaç düz satırlara açılır; ok düğmeleri kardeşler arasındaki yere göre çalışır. */
const rows = computed(() => {
  const withMoves = (siblings: readonly SitePage[]) =>
    siblings.map((page, i) => ({
      page,
      canGoUp: i > 0 && !siblings[i - 1]?.isHome,
      canGoDown: i < siblings.length - 1 && !page.isHome,
    }))
  const tree = pageTree(store.pages)
  return withMoves(tree.map(({ page }) => page)).flatMap((row, i) => [
    { ...row, isChild: false },
    ...withMoves(tree[i]?.children ?? []).map((child) => ({ ...child, isChild: true })),
  ])
})
const remove = ({ id, title }: SitePage) =>
  run(t('content.pages.removed', { title }), () => store.removePage(id))
</script>

<template>
  <div class="space-y-5">
    <PageHeading :title="$t('content.nav.pages')" :subtitle="$t('content.pages.subtitle')">
      <Button as-child>
        <RouterLink :to="{ name: 'content-page-new' }">
          <Plus />{{ $t('content.pages.new') }}
        </RouterLink>
      </Button>
    </PageHeading>
    <div class="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <PanelCard :title="$t('content.pages.tree')" :subtitle="$t('content.pages.treeDesc')" flush>
        <TransitionGroup
          tag="ul"
          move-class="transition-transform duration-200 motion-reduce:transition-none"
          class="divide-border/60 divide-y border-t"
        >
          <li v-for="{ page, isChild, canGoUp, canGoDown } in rows" :key="page.id">
            <PageRow
              :page="page"
              :is-child="isChild"
              :can-go-up="canGoUp"
              :can-go-down="canGoDown"
              @move="store.shiftPage(page.id, $event)"
              @menu="store.setInMenu(page.id, $event)"
              @remove="remove(page)"
            />
          </li>
        </TransitionGroup>
      </PanelCard>
      <MenuPreview :pages="store.pages" />
    </div>
  </div>
</template>
