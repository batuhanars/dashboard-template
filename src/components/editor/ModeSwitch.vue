<script setup lang="ts">
import { Eye, PenLine } from 'lucide-vue-next'

/** Yazma ve önizleme arasında geçiş. */
const mode = defineModel<'write' | 'preview'>({ required: true })
const { t } = useI18n()
const modes = computed(() => [
  { value: 'write' as const, label: t('editor.write'), icon: PenLine },
  { value: 'preview' as const, label: t('editor.preview'), icon: Eye },
])
</script>

<template>
  <SegmentedControl v-model="mode" :items="modes" :label="$t('editor.mode')" />
</template>
