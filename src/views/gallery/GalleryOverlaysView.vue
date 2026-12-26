<script setup lang="ts">
import ComponentPage from './components/ComponentPage.vue'
import DemoConfirm from './components/DemoConfirm.vue'
import DemoContext from './components/DemoContext.vue'
import DemoDropdown from './components/DemoDropdown.vue'
import DemoModal from './components/DemoModal.vue'
import DemoPopover from './components/DemoPopover.vue'
import DemoSheet from './components/DemoSheet.vue'
import DemoTip from './components/DemoTip.vue'
import DemoToast from './components/DemoToast.vue'

const ITEMS = [
  { id: 'modal', name: 'ModalDialog', demo: DemoModal },
  { id: 'confirm', name: 'useConfirm()', demo: DemoConfirm },
  { id: 'sheet', name: 'Sheet', demo: DemoSheet },
  { id: 'dropdown', name: 'DropdownMenu', demo: DemoDropdown },
  { id: 'context', name: 'ContextMenu', demo: DemoContext },
  { id: 'popover', name: 'PopoverCard', demo: DemoPopover },
  { id: 'tip', name: 'data-tip', demo: DemoTip },
  { id: 'toast', name: 'toast()', demo: DemoToast },
]
</script>

<template>
  <ComponentPage
    :title="$t('nav.galleryOverlays')"
    :description="$t('gallery.page.overlays')"
    :items="ITEMS"
  />
</template>
