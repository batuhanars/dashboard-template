<script setup lang="ts">
const MAX_PIECES = 10
const MAX_WEIGHT = 30

const id = useId()
const pieces = ref<number | null>(2)
const weight = ref<number | null>(7.5)
const wrong = ref<number | null>(null)
</script>

<template>
  <div class="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <div class="space-y-1.5">
      <Label :for="`${id}-pieces`">{{ $t('gallery.demo.pieces', { max: MAX_PIECES }) }}</Label>
      <NumberStepper :id="`${id}-pieces`" v-model="pieces" :min="1" :max="MAX_PIECES" />
    </div>
    <div class="space-y-1.5">
      <Label :for="`${id}-weight`">{{ $t('gallery.demo.weight') }}</Label>
      <NumberStepper
        :id="`${id}-weight`"
        v-model="weight"
        :min="0"
        :max="MAX_WEIGHT"
        :step="0.5"
        unit="kg"
      />
    </div>
    <div class="space-y-1.5">
      <Label :for="`${id}-disabled`">{{ $t('gallery.state.disabled') }}</Label>
      <NumberStepper :id="`${id}-disabled`" v-model="pieces" disabled />
    </div>
    <div class="space-y-1.5">
      <Label :for="`${id}-wrong`">{{ $t('gallery.state.invalid') }}</Label>
      <NumberStepper :id="`${id}-wrong`" v-model="wrong" :min="1" :invalid="wrong === null" />
      <p v-if="wrong === null" class="text-destructive text-xs">{{ $t('validation.required') }}</p>
    </div>
  </div>
</template>
