<script setup lang="ts">
import RichTextEditor from './RichTextEditor.vue'
import TitleInput from './TitleInput.vue'

/** Başlık ve yazı alanı; eksik alanın hatası altında yazar. */
defineProps<{
  errors: { title: string; html: string }
  uploadImage?: (file: File) => Promise<string>
}>()
const title = defineModel<string>('title', { required: true })
const html = defineModel<string>('html', { required: true })
</script>

<template>
  <!-- Araç çubuğu, DashboardLayout'un iç boşluğunu aşıp üst kenara yapışır -->
  <PanelCard
    class="[--editor-sticky-top:-1rem] sm:[--editor-sticky-top:-1.5rem]"
    content-class="space-y-4"
  >
    <TitleInput v-model="title" :error="errors.title" />
    <div class="space-y-1.5">
      <RichTextEditor
        v-model="html"
        :label="$t('editor.body')"
        :placeholder="$t('editor.bodyPlaceholder')"
        :invalid="!!errors.html"
        :upload-image="uploadImage"
      />
      <p v-if="errors.html" class="text-destructive text-xs">{{ errors.html }}</p>
    </div>
  </PanelCard>
</template>
