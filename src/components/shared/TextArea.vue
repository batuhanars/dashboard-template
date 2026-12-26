<script setup lang="ts">
/** Çok satırlı metin alanı; `rows`, `placeholder`, `maxlength` gibi öznitelikler doğrudan geçer. */
const model = defineModel<string>({ required: true })
const field = useTemplateRef<HTMLTextAreaElement>('field')

defineExpose({ focus: () => field.value?.focus() })
</script>

<template>
  <textarea
    ref="field"
    v-model="model"
    class="border-input dark:bg-input/30 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
  />
</template>
