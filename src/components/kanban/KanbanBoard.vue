<script setup lang="ts">
/** Sütunları yan yana dizer; dar ekranda yana kaydırılır. */
defineProps<{
  /** Ekran okuyucuya bildirilen son taşıma. */
  announcement?: string
  /** Beş ve üzeri sütun: geniş ekranda sütunlar daralır, hepsi birden görünür. */
  dense?: boolean
}>()
</script>

<template>
  <div>
    <p class="sr-only" aria-live="polite">{{ announcement }}</p>
    <div
      class="-mx-4 grid snap-x snap-proximity scroll-px-4 auto-cols-[minmax(17rem,1fr)] grid-flow-col items-start gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6"
      :class="dense && 'xl:auto-cols-[minmax(13.25rem,1fr)] xl:gap-3'"
    >
      <slot />
    </div>
  </div>
</template>
