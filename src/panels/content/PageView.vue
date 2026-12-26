<script setup lang="ts">
import MissingRecord from './components/MissingRecord.vue'
import PageEditor from './components/PageEditor.vue'
import { useContentStore } from './store'

const route = useRoute()
const store = useContentStore()
const id = computed(() => (typeof route.params.id === 'string' ? route.params.id : undefined))
</script>

<template>
  <MissingRecord
    v-if="id && !store.findPage(id)"
    :title="$t('content.pages.notFound')"
    to="content-pages"
    :label="$t('content.nav.pages')"
  />
  <!-- Yeni sayfa kaydedilince adresi değişir; form kayıtlı hâliyle yeniden kurulur -->
  <PageEditor v-else :id="id" :key="id ?? 'new'" />
</template>
