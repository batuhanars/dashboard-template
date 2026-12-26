<script setup lang="ts">
import MissingRecord from './components/MissingRecord.vue'
import PostEditor from './components/PostEditor.vue'
import { useContentStore } from './store'

const route = useRoute()
const store = useContentStore()
const id = computed(() => (typeof route.params.id === 'string' ? route.params.id : undefined))
</script>

<template>
  <MissingRecord
    v-if="id && !store.findPost(id)"
    :title="$t('content.posts.notFound')"
    to="content-posts"
    :label="$t('content.nav.posts')"
  />
  <!-- Yeni yazı kaydedilince adresi değişir; form kayıtlı hâliyle yeniden kurulur -->
  <PostEditor v-else :id="id" :key="id ?? 'new'" />
</template>
