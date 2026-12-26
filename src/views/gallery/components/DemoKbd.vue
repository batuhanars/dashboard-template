<script setup lang="ts">
const SHORTCUTS = [
  { key: 'search', keys: ['Ctrl', 'K'] },
  { key: 'save', keys: ['Ctrl', 'S'] },
  { key: 'close', keys: ['Esc'] },
]
</script>

<template>
  <ul class="max-w-sm divide-y text-sm">
    <li
      v-for="item in SHORTCUTS"
      :key="item.key"
      class="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0"
    >
      {{ $t(`gallery.demo.shortcut.${item.key}`) }}
      <span class="flex gap-1">
        <KeyCap v-for="name in item.keys" :key="name">{{ name }}</KeyCap>
      </span>
    </li>
  </ul>
</template>
