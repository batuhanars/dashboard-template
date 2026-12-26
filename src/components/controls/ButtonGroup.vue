<script setup lang="ts">
/** Yan yana düğmeleri tek parça gösterir. */
defineProps<{ label: string }>()
</script>

<template>
  <div
    role="group"
    :aria-label="label"
    class="inline-flex w-fit [&>*]:relative [&>*]:focus-visible:z-2 [&>*:not(:first-child)]:-ml-px [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none"
  >
    <slot />
  </div>
</template>
