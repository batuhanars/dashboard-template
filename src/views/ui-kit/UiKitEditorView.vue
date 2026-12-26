<script setup lang="ts">
import ArticlePreview from '@/components/editor/ArticlePreview.vue'
import ModeSwitch from '@/components/editor/ModeSwitch.vue'
import PublishCard from '@/components/editor/PublishCard.vue'
import SearchCard from '@/components/editor/SearchCard.vue'
import WriteCard from '@/components/editor/WriteCard.vue'
import EditorDetails from './components/EditorDetails.vue'
import UiKitPage from './components/UiKitPage.vue'
import { useArticle } from './components/useArticle'

const { article, cover, status, errors, isDirty, setSlug, tidySlug, save, publish } = useArticle()

const coverUrl = useObjectUrl(cover)
const mode = ref<'write' | 'preview'>('write')
/** Eksik alan varsa önizlemeden yazıya dönülür ki hata görünsün. */
function submit(run: () => boolean) {
  if (!run()) mode.value = 'write'
}
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitEditor')" :description="$t('uiKit.editor.description')">
    <template #actions><ModeSwitch v-model="mode" /></template>
    <div class="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <WriteCard
        v-show="mode === 'write'"
        v-model:title="article.title"
        v-model:html="article.html"
        :errors="errors"
      />
      <ArticlePreview
        v-if="mode === 'preview'"
        :title="article.title"
        :html="article.html"
        :category="$t(`uiKit.editor.category.${article.category}`)"
        :tags="article.tags"
        :cover="coverUrl"
      />
      <div class="space-y-5">
        <PublishCard
          v-model:publish-on="article.publishOn"
          :status="status"
          :is-dirty="isDirty"
          @draft="submit(() => save('draft'))"
          @publish="submit(publish)"
        />
        <EditorDetails
          v-model:cover="cover"
          v-model:category="article.category"
          v-model:tags="article.tags"
        />
        <SearchCard
          v-model:summary="article.summary"
          section="blog"
          :title="article.title"
          :slug="article.slug"
          @slug="setSlug"
          @tidy="tidySlug"
        />
      </div>
    </div>
  </UiKitPage>
</template>
