<script setup lang="ts">
import { useField } from 'vee-validate'

const props = defineProps<{
  name: string
  label?: string
  type?: string
  placeholder?: string
  inputmode?: 'text' | 'decimal' | 'numeric'
  autocomplete?: string
}>()

const { value, errorMessage } = useField<string>(() => props.name)
</script>

<template>
  <div class="space-y-1.5">
    <Label v-if="label" :for="name">{{ label }}</Label>
    <PasswordInput
      v-if="type === 'password'"
      :id="name"
      v-model="value"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :aria-invalid="!!errorMessage || undefined"
    />
    <Input
      v-else
      :id="name"
      v-model="value"
      :type="type ?? 'text'"
      :placeholder="placeholder"
      :inputmode="inputmode"
      :autocomplete="autocomplete"
      :class="errorMessage ? 'border-destructive focus-visible:ring-destructive' : ''"
    />
    <p v-if="errorMessage" class="text-destructive text-xs">{{ errorMessage }}</p>
  </div>
</template>
