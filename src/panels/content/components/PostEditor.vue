<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import ArticlePreview from '@/components/editor/ArticlePreview.vue'
import ModeSwitch from '@/components/editor/ModeSwitch.vue'
import PublishCard from '@/components/editor/PublishCard.vue'
import SearchCard from '@/components/editor/SearchCard.vue'
import WriteCard from '@/components/editor/WriteCard.vue'
import type { PostState } from '../posts'
import { useContentStore } from '../store'
import PageHeading from './PageHeading.vue'
import PostDetails from './PostDetails.vue'
import { usePostActions } from './usePostActions'
import { usePostForm } from './usePostForm'

/** `id` verilmezse yeni yazı. */
const props = defineProps<{ id?: string }>()
const router = useRouter()
const store = useContentStore()
const { remove } = usePostActions()
const { article, errors, isDirty, status, setSlug, tidySlug, markSaved, save } = usePostForm(
  props.id,
)
const mode = ref<'write' | 'preview'>('write')
const canReview = computed(() => status.value === 'draft' || status.value === 'review')

const uploadImage = async (file: File) => (await store.addMedia(file)).src
/** Eksik alan varsa önizlemeden yazıya dönülür ki hata görünsün. */
function submit(state: PostState) {
  if (!save(state)) mode.value = 'write'
}
async function removePost() {
  if (!props.id) return
  markSaved()
  await router.push({ name: 'content-posts' })
  remove([props.id])
}
</script>

<template>
  <div class="space-y-5">
    <PageHeading :title="$t(id ? 'content.posts.edit' : 'content.posts.new')">
      <template #back>
        <BackLink to="content-posts" class="mb-2">{{ $t('content.nav.posts') }}</BackLink>
      </template>
      <Button v-if="id" variant="outline" class="text-destructive" @click="removePost">
        <Trash2 />{{ $t('common.delete') }}
      </Button>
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
      <ArticlePreview
        v-if="mode === 'preview'"
        :title="article.title"
        :html="article.html"
        :category="$t(`content.category.${article.category}`)"
        :tags="article.tags"
        :cover="store.findMedia(article.coverId)?.src"
      />
      <div class="space-y-5">
        <PublishCard
          v-model:publish-on="article.publishOn"
          :status="status"
          :is-dirty="isDirty"
          @draft="submit('draft')"
          @publish="submit('published')"
        >
          <template v-if="canReview" #actions>
            <Button variant="outline" class="w-full" @click="submit('review')">
              {{ $t(status === 'review' ? 'common.save' : 'content.posts.sendToReview') }}
            </Button>
          </template>
        </PublishCard>
        <PostDetails
          v-model:cover-id="article.coverId"
          v-model:category="article.category"
          v-model:author-id="article.authorId"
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
  </div>
</template>
