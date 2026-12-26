<script setup lang="ts">
/** İçeriği yumuşakça açıp kapatır. Kapalıyken içerik klavyeye ve ekran okuyucuya da kapalıdır. */
defineProps<{ open: boolean }>()
</script>

<template>
  <div
    class="grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none"
    :class="open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0'"
    :inert="!open"
  >
    <div class="min-h-0 overflow-hidden"><slot /></div>
  </div>
</template>
