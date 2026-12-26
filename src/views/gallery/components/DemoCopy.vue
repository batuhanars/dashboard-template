<script setup lang="ts">
import DemoState from './DemoState.vue'

const LINK = 'https://ornek.com/davet/8f3k2'
const IBAN = 'TR00 0000 0000 0000 0000 0000 00'
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2">
    <DemoState :label="$t('gallery.state.inInput')">
      <div class="flex gap-2">
        <Input :model-value="LINK" readonly :aria-label="$t('gallery.demo.inviteLink')" />
        <CopyButton :text="LINK" :label="$t('common.copy')" />
      </div>
    </DemoState>
    <DemoState :label="$t('gallery.state.iconOnly')">
      <p class="flex h-9 items-center gap-1 text-sm tabular-nums">
        <span class="truncate">{{ IBAN }}</span>
        <CopyButton :text="IBAN.replaceAll(' ', '')" />
      </p>
    </DemoState>
  </div>
</template>
