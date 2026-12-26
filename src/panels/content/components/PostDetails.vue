<script setup lang="ts">
import { CATEGORIES, type Category } from '../posts'
import { useContentStore } from '../store'
import CoverPicker from './CoverPicker.vue'

const coverId = defineModel<string | null>('coverId', { required: true })
const category = defineModel<Category>('category', { required: true })
const authorId = defineModel<string>('authorId', { required: true })
const tags = defineModel<string[]>('tags', { required: true })

const { t } = useI18n()
const store = useContentStore()
const id = useId()
const categories = computed(() =>
  CATEGORIES.map((value) => ({ value, label: t(`content.category.${value}`) })),
)
const authors = store.authors.map((author) => ({ value: author.id, label: author.name }))
</script>

<template>
  <PanelCard :title="$t('content.posts.details')" content-class="space-y-4">
    <CoverPicker v-model="coverId" />
    <ChoiceSelect
      :id="`${id}-category`"
      v-model="category"
      :label="$t('content.posts.column.category')"
      :items="categories"
    />
    <ChoiceSelect
      :id="`${id}-author`"
      v-model="authorId"
      :label="$t('content.posts.column.author')"
      :items="authors"
    />
    <div class="space-y-1.5">
      <Label :for="`${id}-tags`">{{ $t('content.posts.tags') }}</Label>
      <TagInput :id="`${id}-tags`" v-model="tags" :placeholder="$t('content.posts.addTag')" />
    </div>
  </PanelCard>
</template>
