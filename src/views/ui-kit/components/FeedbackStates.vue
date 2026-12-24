<script setup lang="ts">
import { FolderPlus, LoaderCircle, Plus } from 'lucide-vue-next'
</script>

<template>
  <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
    <PanelCard :title="$t('uiKit.feedback.empty')">
      <EmptyState
        :icon="FolderPlus"
        :title="$t('uiKit.feedback.emptyTitle')"
        :description="$t('uiKit.feedback.emptyDesc')"
      >
        <Button size="sm"><Plus />{{ $t('uiKit.feedback.newProject') }}</Button>
      </EmptyState>
    </PanelCard>
    <PanelCard :title="$t('uiKit.feedback.skeleton')" content-class="space-y-4">
      <Skeleton class="h-32 w-full rounded-lg" />
      <Skeleton class="h-4 w-2/3" />
      <Skeleton class="h-4 w-full" />
      <Skeleton class="h-4 w-1/2" />
    </PanelCard>
    <PanelCard
      :title="$t('uiKit.feedback.spinner')"
      content-class="flex flex-col items-center justify-center gap-3 py-10"
    >
      <LoaderCircle class="text-primary size-8 animate-spin" />
      <p class="text-muted-foreground text-sm">{{ $t('common.loading') }}</p>
    </PanelCard>
  </div>
</template>
