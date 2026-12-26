<script setup lang="ts">
import { Check, Copy } from 'lucide-vue-next'
import type { ButtonVariants } from '@/components/ui/button'

const COPIED_MS = 1500

/** Metni panoya kopyalar ve kısa süre onay işareti gösterir. Yazı verilmezse yalnızca ikon çizilir. */
const props = defineProps<{ text: string; label?: string; variant?: ButtonVariants['variant'] }>()
const { copy, copied } = useClipboard({ legacy: true, copiedDuring: COPIED_MS })
</script>

<template>
  <Button
    type="button"
    :variant="variant ?? (label ? 'outline' : 'ghost')"
    :size="label ? 'default' : 'icon-sm'"
    :aria-label="label ? undefined : $t('common.copy')"
    :data-tip="label ? undefined : $t('common.copy')"
    @click="copy(props.text)"
  >
    <Check v-if="copied" class="text-success" />
    <Copy v-else />
    <template v-if="label">{{ copied ? $t('common.copied') : label }}</template>
    <span class="sr-only" aria-live="polite">{{ copied ? $t('common.copied') : '' }}</span>
  </Button>
</template>
