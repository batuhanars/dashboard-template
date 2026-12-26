<script setup lang="ts">
import { initials } from '@/lib/format'

/** Kişinin baş harfleri; adı ipucunda ve ekran okuyucuda. */
defineProps<{ name: string }>()
</script>

<template>
  <span
    class="bg-primary/10 text-primary flex size-6 shrink-0 items-center justify-center rounded-full text-[0.625rem] font-semibold"
    :data-tip="name"
  >
    <span aria-hidden="true">{{ initials(name) }}</span>
    <span class="sr-only">{{ name }}</span>
  </span>
</template>
