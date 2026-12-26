<script setup lang="ts">
const id = useId()
const password = ref('gizli-sifre')
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2">
    <div class="space-y-1.5">
      <Label :for="`${id}-password`">{{ $t('auth.login.password') }}</Label>
      <PasswordInput :id="`${id}-password`" v-model="password" autocomplete="off" />
    </div>
    <div class="space-y-1.5">
      <Label :for="`${id}-disabled`">{{ $t('gallery.state.disabled') }}</Label>
      <PasswordInput :id="`${id}-disabled`" v-model="password" autocomplete="off" disabled />
    </div>
  </div>
</template>
