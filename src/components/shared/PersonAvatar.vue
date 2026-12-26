<script setup lang="ts">
import { initials } from '@/lib/format'

/** Resim yoksa ya da yüklenemezse baş harfler görünür. */
defineProps<{ name: string; src?: string; online?: boolean }>()
</script>

<template>
  <span class="relative inline-flex shrink-0">
    <Avatar class="size-10">
      <AvatarImage v-if="src" :src="src" alt="" class="object-cover" />
      <AvatarFallback class="bg-primary/10 text-primary text-xs font-semibold" aria-hidden="true">
        {{ initials(name) }}
      </AvatarFallback>
    </Avatar>
    <span
      v-if="online"
      class="bg-chart-success ring-card absolute right-0 bottom-0 size-2.5 rounded-full ring-2"
    >
      <span class="sr-only">{{ $t('common.online') }}</span>
    </span>
  </span>
</template>
