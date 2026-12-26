<script setup lang="ts">
const PAGE_COUNT = 12
const page = ref(4)
</script>

<template>
  <PageNav v-model="page" :page-count="PAGE_COUNT" />
</template>
