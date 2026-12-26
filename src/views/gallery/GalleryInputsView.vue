<script setup lang="ts">
import ComponentPage from './components/ComponentPage.vue'
import DemoCode from './components/DemoCode.vue'
import DemoDate from './components/DemoDate.vue'
import DemoImage from './components/DemoImage.vue'
import DemoNumber from './components/DemoNumber.vue'
import DemoPassword from './components/DemoPassword.vue'
import DemoRepeat from './components/DemoRepeat.vue'
import DemoText from './components/DemoText.vue'

const ITEMS = [
  { id: 'text', name: 'Input, TextArea, FormField', demo: DemoText },
  { id: 'password', name: 'PasswordInput', demo: DemoPassword },
  { id: 'number', name: 'NumberStepper', demo: DemoNumber },
  { id: 'code', name: 'CodeInput', demo: DemoCode },
  { id: 'date', name: 'DatePicker, DateRangePicker', demo: DemoDate },
  { id: 'image', name: 'ImageInput', demo: DemoImage },
  { id: 'repeat', name: 'RepeatableRows', demo: DemoRepeat },
]
</script>

<template>
  <ComponentPage
    :title="$t('nav.galleryInputs')"
    :description="$t('gallery.page.inputs')"
    :items="ITEMS"
  />
</template>
