<script setup lang="ts">
import DemoState from './DemoState.vue'

const cover = ref<File | null>(null)
const photo = ref<File | null>(null)
</script>

<template>
  <div class="grid items-start gap-5 sm:grid-cols-[minmax(0,20rem)_auto]">
    <DemoState :label="$t('gallery.demo.cover')">
      <ImageInput v-model="cover" :label="$t('gallery.demo.pickImage')" />
    </DemoState>
    <DemoState :label="$t('gallery.demo.photo')">
      <ImageInput v-model="photo" :label="$t('gallery.demo.pickPhoto')" round />
    </DemoState>
  </div>
</template>
