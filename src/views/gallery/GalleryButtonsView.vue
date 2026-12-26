<script setup lang="ts">
import ComponentPage from './components/ComponentPage.vue'
import DemoAvatar from './components/DemoAvatar.vue'
import DemoBadge from './components/DemoBadge.vue'
import DemoButton from './components/DemoButton.vue'
import DemoButtonGroup from './components/DemoButtonGroup.vue'
import DemoCopy from './components/DemoCopy.vue'
import DemoKbd from './components/DemoKbd.vue'
import DemoSegmented from './components/DemoSegmented.vue'
import DemoToggle from './components/DemoToggle.vue'

const ITEMS = [
  { id: 'button', name: 'Button', demo: DemoButton },
  { id: 'toggle', name: 'ToggleButton', demo: DemoToggle },
  { id: 'buttonGroup', name: 'ButtonGroup', demo: DemoButtonGroup },
  { id: 'segmented', name: 'SegmentedControl', demo: DemoSegmented },
  { id: 'copy', name: 'CopyButton', demo: DemoCopy },
  { id: 'badge', name: 'StatusBadge, Badge', demo: DemoBadge },
  { id: 'avatar', name: 'PersonAvatar, Avatar', demo: DemoAvatar },
  { id: 'kbd', name: 'KeyCap', demo: DemoKbd },
]
</script>

<template>
  <ComponentPage
    :title="$t('nav.galleryButtons')"
    :description="$t('gallery.page.buttons')"
    :items="ITEMS"
  />
</template>
