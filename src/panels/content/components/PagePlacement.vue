<script setup lang="ts">
import type { SitePage } from '../pages'

/** Sayfanın menüdeki yeri. */
const props = defineProps<{ parents: readonly SitePage[]; canMove: boolean }>()
const parentId = defineModel<string | null>('parentId', { required: true })
const isInMenu = defineModel<boolean>('isInMenu', { required: true })

const TOP = 'top'
const { t } = useI18n()
const id = useId()
const items = computed(() => [
  { value: TOP, label: t('content.pages.topLevel') },
  ...props.parents.map((page) => ({ value: page.id, label: page.title })),
])
const parent = computed({
  get: () => parentId.value ?? TOP,
  set: (value) => (parentId.value = value === TOP ? null : value),
})
</script>

<template>
  <PanelCard :title="$t('content.pages.placement')" content-class="space-y-4">
    <div class="flex items-center justify-between gap-4">
      <Label :for="`${id}-menu`">{{ $t('content.pages.showInMenu') }}</Label>
      <Switch :id="`${id}-menu`" v-model="isInMenu" />
    </div>
    <ChoiceSelect
      v-if="canMove"
      :id="`${id}-parent`"
      v-model="parent"
      :label="$t('content.pages.parent')"
      :items="items"
    />
    <p v-else class="text-muted-foreground text-xs">{{ $t('content.pages.cannotMove') }}</p>
  </PanelCard>
</template>
