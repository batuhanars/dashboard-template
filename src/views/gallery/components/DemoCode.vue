<script setup lang="ts">
import DemoState from './DemoState.vue'

const RIGHT_CODE = '123456'

const code = ref('')
const isChecked = ref(false)
const isRight = computed(() => code.value === RIGHT_CODE)
watch(code, () => (isChecked.value = false))
</script>

<template>
  <div class="grid gap-5 sm:grid-cols-2">
    <DemoState :label="$t('gallery.demo.codeHint', { code: RIGHT_CODE })">
      <CodeInput v-model="code" :invalid="isChecked && !isRight" @complete="isChecked = true" />
      <p
        class="min-h-4 text-xs"
        :class="isRight ? 'text-success' : 'text-destructive'"
        aria-live="polite"
      >
        {{ isChecked ? $t(isRight ? 'gallery.demo.codeRight' : 'gallery.demo.codeWrong') : '' }}
      </p>
    </DemoState>
    <DemoState :label="$t('gallery.state.disabled')">
      <CodeInput model-value="1234" :length="4" disabled />
    </DemoState>
  </div>
</template>
