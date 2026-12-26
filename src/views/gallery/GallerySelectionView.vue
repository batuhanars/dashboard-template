<script setup lang="ts">
import ComponentPage from './components/ComponentPage.vue'
import DemoCheckbox from './components/DemoCheckbox.vue'
import DemoChips from './components/DemoChips.vue'
import DemoChoice from './components/DemoChoice.vue'
import DemoMultiSelect from './components/DemoMultiSelect.vue'
import DemoRating from './components/DemoRating.vue'
import DemoSelect from './components/DemoSelect.vue'
import DemoSlider from './components/DemoSlider.vue'
import DemoTags from './components/DemoTags.vue'

const ITEMS = [
  { id: 'select', name: 'ChoiceSelect, SearchSelect, Select', demo: DemoSelect },
  { id: 'multi', name: 'MultiSelect', demo: DemoMultiSelect },
  { id: 'tags', name: 'TagInput', demo: DemoTags },
  { id: 'checkbox', name: 'Checkbox, Switch', demo: DemoCheckbox },
  { id: 'choice', name: 'ChoiceGroup', demo: DemoChoice },
  { id: 'chips', name: 'ChipToggle', demo: DemoChips },
  { id: 'slider', name: 'RangeSlider', demo: DemoSlider },
  { id: 'rating', name: 'RatingInput, RatingStars', demo: DemoRating },
]
</script>

<template>
  <ComponentPage
    :title="$t('nav.gallerySelection')"
    :description="$t('gallery.page.selection')"
    :items="ITEMS"
  />
</template>
