<script setup lang="ts">
import { ToolbarButton } from 'reka-ui'

/** Editör araç çubuğunun ikon düğmesi. */
defineProps<{ label: string; active?: boolean; toggle?: boolean; disabled?: boolean }>()
</script>

<template>
  <ToolbarButton
    type="button"
    :disabled="disabled"
    :aria-label="label"
    :aria-pressed="toggle ? !!active : undefined"
    :data-tip="label"
    class="hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring/50 data-[state=open]:bg-accent flex size-8 shrink-0 items-center justify-center rounded-md transition-colors outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4"
    :class="active && 'bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary'"
  >
    <slot />
  </ToolbarButton>
</template>
