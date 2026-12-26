<script setup lang="ts">
import ComponentPage from './components/ComponentPage.vue'
import DemoAccordion from './components/DemoAccordion.vue'
import DemoAlert from './components/DemoAlert.vue'
import DemoBreadcrumb from './components/DemoBreadcrumb.vue'
import DemoCard from './components/DemoCard.vue'
import DemoEmpty from './components/DemoEmpty.vue'
import DemoPagination from './components/DemoPagination.vue'
import DemoProgress from './components/DemoProgress.vue'
import DemoSectionNav from './components/DemoSectionNav.vue'
import DemoSlides from './components/DemoSlides.vue'
import DemoSteps from './components/DemoSteps.vue'
import DemoTabs from './components/DemoTabs.vue'

const ITEMS = [
  { id: 'tabs', name: 'FolderTabs, Tabs', demo: DemoTabs },
  { id: 'accordion', name: 'AccordionList', demo: DemoAccordion },
  { id: 'steps', name: 'StepProgress', demo: DemoSteps },
  { id: 'breadcrumb', name: 'Breadcrumb', demo: DemoBreadcrumb },
  { id: 'pagination', name: 'PageNav', demo: DemoPagination },
  { id: 'slides', name: 'SlideShow', demo: DemoSlides },
  { id: 'sectionNav', name: 'SectionNav', demo: DemoSectionNav },
  { id: 'card', name: 'PanelCard, StatCard, DetailList', demo: DemoCard },
  { id: 'alert', name: 'AlertBanner', demo: DemoAlert },
  { id: 'progress', name: 'ProgressBar, Skeleton', demo: DemoProgress },
  { id: 'empty', name: 'EmptyState', demo: DemoEmpty },
]
</script>

<template>
  <ComponentPage
    :title="$t('nav.galleryContent')"
    :description="$t('gallery.page.content')"
    :items="ITEMS"
  />
</template>
