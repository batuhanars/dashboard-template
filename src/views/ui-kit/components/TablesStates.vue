<script setup lang="ts">
import { SearchX } from 'lucide-vue-next'
</script>

<template>
  <div class="grid gap-5 xl:grid-cols-2">
    <PanelCard :title="$t('uiKit.tables.loading')" content-class="space-y-4">
      <div v-for="i in 4" :key="i" class="flex items-center gap-3">
        <Skeleton class="size-9 rounded-full" />
        <div class="flex-1 space-y-2">
          <Skeleton class="h-3 w-1/3" />
          <Skeleton class="h-3 w-1/2" />
        </div>
        <Skeleton class="h-5 w-16 rounded-full" />
      </div>
    </PanelCard>
    <PanelCard :title="$t('uiKit.tables.empty')">
      <EmptyState
        :icon="SearchX"
        :title="$t('common.noRecords')"
        :description="$t('uiKit.tables.emptyDesc')"
      />
    </PanelCard>
  </div>
</template>
