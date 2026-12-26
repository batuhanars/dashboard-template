<script setup lang="ts">
import { LayoutGrid, List, Map } from 'lucide-vue-next'
import DemoState from './DemoState.vue'

const { t } = useI18n()
const plan = ref<'monthly' | 'yearly'>('monthly')
const view = ref<'list' | 'grid' | 'map'>('grid')
const plans = computed(() => [
  { value: 'monthly' as const, label: t('gallery.forms.monthly') },
  { value: 'yearly' as const, label: t('gallery.forms.yearly') },
])
const views = computed(() => [
  { value: 'list' as const, label: t('gallery.demo.view.list'), icon: List },
  { value: 'grid' as const, label: t('gallery.demo.view.grid'), icon: LayoutGrid },
  { value: 'map' as const, label: t('gallery.demo.view.map'), icon: Map },
])
</script>

<template>
  <div class="flex flex-wrap gap-x-8 gap-y-5">
    <DemoState :label="$t('gallery.state.default')">
      <SegmentedControl v-model="plan" :items="plans" :label="$t('gallery.forms.billing')" />
    </DemoState>
    <DemoState :label="$t('gallery.state.withIcon')">
      <SegmentedControl v-model="view" :items="views" :label="$t('gallery.demo.view.label')" />
    </DemoState>
    <DemoState :label="$t('gallery.state.disabled')">
      <SegmentedControl
        v-model="plan"
        :items="plans"
        :label="$t('gallery.forms.billing')"
        disabled
      />
    </DemoState>
  </div>
</template>
