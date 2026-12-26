<script setup lang="ts">
/** Büyük yazı başlığı. Uzun başlık alt satıra geçsin diye textarea; Enter satır açmaz. */
defineProps<{ error?: string }>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <div class="space-y-1.5">
    <textarea
      v-model="model"
      rows="1"
      class="placeholder:text-muted-foreground focus-visible:border-ring hover:border-input aria-invalid:border-destructive field-sizing-content w-full resize-none border-b border-transparent bg-transparent pb-2 text-2xl font-bold tracking-tight outline-none"
      :placeholder="$t('editor.titlePlaceholder')"
      :aria-label="$t('editor.titleLabel')"
      :aria-invalid="!!error"
      @keydown.enter.prevent
    />
    <p v-if="error" class="text-destructive text-xs">{{ error }}</p>
  </div>
</template>
