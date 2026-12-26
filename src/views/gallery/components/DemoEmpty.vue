<script setup lang="ts">
import { FolderPlus, Plus } from 'lucide-vue-next'
</script>

<template>
  <EmptyState
    :icon="FolderPlus"
    :title="$t('gallery.feedback.emptyTitle')"
    :description="$t('gallery.feedback.emptyDesc')"
  >
    <Button size="sm"><Plus />{{ $t('gallery.feedback.newProject') }}</Button>
  </EmptyState>
</template>
