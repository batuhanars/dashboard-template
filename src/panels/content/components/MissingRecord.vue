<script setup lang="ts">
import { SearchX } from 'lucide-vue-next'

/** Silinmiş ya da hiç olmamış kaydın adresi açılınca görünür. */
defineProps<{ title: string; to: string; label: string }>()
</script>

<template>
  <PanelCard>
    <EmptyState :icon="SearchX" :title="title" :description="$t('content.missing')">
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: to }">{{ label }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
