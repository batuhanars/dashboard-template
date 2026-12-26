<script setup lang="ts">
import ArticlePreview from '@/components/editor/ArticlePreview.vue'
import ModeSwitch from '@/components/editor/ModeSwitch.vue'
import PublishCard from '@/components/editor/PublishCard.vue'
import SearchCard from '@/components/editor/SearchCard.vue'
import WriteCard from '@/components/editor/WriteCard.vue'
import { useContentStore } from '../store'
import PageHeading from './PageHeading.vue'
import PagePlacement from './PagePlacement.vue'
import { usePageForm } from './usePageForm'

/** `id` verilmezse yeni sayfa. */
const props = defineProps<{ id?: string }>()
const store = useContentStore()
const { article, errors, isDirty, page, status, canMove, parents, setSlug, tidySlug, save } =
  usePageForm(props.id)
const mode = ref<'write' | 'preview'>('write')

const uploadImage = async (file: File) => (await store.addMedia(file)).src
/** Eksik alan varsa önizlemeden yazıya dönülür ki hata görünsün. */
function submit(isPublished: boolean) {
  if (!save(isPublished)) mode.value = 'write'
}
</script>

<template>
  <div class="space-y-5">
    <PageHeading :title="$t(id ? 'content.pages.edit' : 'content.pages.new')">
      <template #back>
        <BackLink to="content-pages" class="mb-2">{{ $t('content.nav.pages') }}</BackLink>
      </template>
      <ModeSwitch v-model="mode" />
    </PageHeading>
    <div class="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <WriteCard
        v-show="mode === 'write'"
        v-model:title="article.title"
        v-model:html="article.html"
        :errors="errors"
        :upload-image="uploadImage"
      />
      <ArticlePreview v-if="mode === 'preview'" :title="article.title" :html="article.html" />
      <div class="space-y-5">
        <PublishCard
          :status="status"
          :is-dirty="isDirty"
          :is-pinned="page?.isHome"
          @draft="submit(false)"
          @publish="submit(true)"
        />
        <PagePlacement
          v-model:parent-id="article.parentId"
          v-model:is-in-menu="article.isInMenu"
          :parents="parents"
          :can-move="canMove"
        />
        <SearchCard
          v-model:summary="article.summary"
          :title="article.title"
          :slug="article.slug"
          :is-slug-locked="page?.isHome"
          @slug="setSlug"
          @tidy="tidySlug"
        />
      </div>
    </div>
  </div>
</template>
