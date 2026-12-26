<script setup lang="ts">
import { ARTICLE_CATEGORIES } from './useArticle'

const cover = defineModel<File | null>('cover', { required: true })
const category = defineModel<(typeof ARTICLE_CATEGORIES)[number]>('category', { required: true })
const tags = defineModel<string[]>('tags', { required: true })

const { t } = useI18n()
const id = useId()
const categories = computed(() =>
  ARTICLE_CATEGORIES.map((value) => ({ value, label: t(`uiKit.editor.category.${value}`) })),
)
</script>

<template>
  <PanelCard :title="$t('uiKit.editor.details')" content-class="space-y-4">
    <ImageInput v-model="cover" :label="$t('uiKit.editor.cover')" />
    <ChoiceSelect
      :id="`${id}-category`"
      v-model="category"
      :label="$t('uiKit.editor.category.label')"
      :items="categories"
    />
    <div class="space-y-1.5">
      <Label :for="`${id}-tags`">{{ $t('uiKit.editor.tags') }}</Label>
      <TagInput
        :id="`${id}-tags`"
        v-model="tags"
        :placeholder="$t('gallery.forms.tagPlaceholder')"
      />
    </div>
  </PanelCard>
</template>
