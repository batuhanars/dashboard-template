<script setup lang="ts">
import { Eye, PenLine } from 'lucide-vue-next'
import EditorDetails from './components/EditorDetails.vue'
import EditorPreview from './components/EditorPreview.vue'
import EditorPublish from './components/EditorPublish.vue'
import EditorSearch from './components/EditorSearch.vue'
import UiKitPage from './components/UiKitPage.vue'
import { useArticle } from './components/useArticle'

const { t } = useI18n()
const { article, cover, status, errors, isDirty, setSlug, tidySlug, save, publish } = useArticle()

const id = useId()
const mode = ref<'write' | 'preview'>('write')
const modes = computed(() => [
  { value: 'write' as const, label: t('uiKit.editor.write'), icon: PenLine },
  { value: 'preview' as const, label: t('uiKit.editor.preview'), icon: Eye },
])
/** Eksik alan varsa önizlemeden yazıya dönülür ki hata görünsün. */
function submit(run: () => boolean) {
  if (!run()) mode.value = 'write'
}
</script>

<template>
  <UiKitPage :title="$t('nav.uiKitEditor')" :description="$t('uiKit.editor.description')">
    <template #actions>
      <SegmentedControl v-model="mode" :items="modes" :label="$t('uiKit.editor.mode')" />
    </template>
    <div class="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <PanelCard
        v-show="mode === 'write'"
        class="[--editor-sticky-top:-1rem] sm:[--editor-sticky-top:-1.5rem]"
        content-class="space-y-4"
      >
        <div class="space-y-1.5">
          <!-- Uzun başlık alt satıra geçsin diye textarea; Enter satır açmaz -->
          <textarea
            :id="`${id}-title`"
            v-model="article.title"
            rows="1"
            class="placeholder:text-muted-foreground focus-visible:border-ring hover:border-input aria-invalid:border-destructive field-sizing-content w-full resize-none border-b border-transparent bg-transparent pb-2 text-2xl font-bold tracking-tight outline-none"
            :placeholder="$t('uiKit.editor.titlePlaceholder')"
            :aria-label="$t('uiKit.editor.titleLabel')"
            :aria-invalid="!!errors.title"
            @keydown.enter.prevent
          />
          <p v-if="errors.title" class="text-destructive text-xs">{{ errors.title }}</p>
        </div>
        <div class="space-y-1.5">
          <RichTextEditor
            v-model="article.html"
            :label="$t('uiKit.editor.body')"
            :placeholder="$t('uiKit.editor.bodyPlaceholder')"
            :invalid="!!errors.html"
          />
          <p v-if="errors.html" class="text-destructive text-xs">{{ errors.html }}</p>
        </div>
      </PanelCard>
      <EditorPreview
        v-if="mode === 'preview'"
        :title="article.title"
        :html="article.html"
        :category="$t(`uiKit.editor.category.${article.category}`)"
        :tags="article.tags"
        :cover="cover"
      />
      <div class="space-y-5">
        <EditorPublish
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
        <EditorSearch
          v-model:summary="article.summary"
          :title="article.title"
          :slug="article.slug"
          @slug="setSlug"
          @tidy="tidySlug"
        />
      </div>
    </div>
  </UiKitPage>
</template>
