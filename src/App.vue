<script setup lang="ts">
const { theme } = useTheme()
</script>

<template>
  <RouterView />
  <Sonner rich-colors :theme="theme" />
  <ConfirmDialog />
  <TipHost />
</template>
