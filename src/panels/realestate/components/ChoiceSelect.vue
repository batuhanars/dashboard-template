<script setup lang="ts" generic="T extends string">
/** Etiketli açılır seçim. */
defineProps<{ id: string; label: string; items: readonly { value: T; label: string }[] }>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <div class="min-w-0 space-y-1.5">
    <Label :for="id">{{ label }}</Label>
    <Select v-model="model">
      <SelectTrigger :id="id" class="w-full"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem v-for="item in items" :key="item.value" :value="item.value">
          {{ item.label }}
        </SelectItem>
      </SelectContent>
    </Select>
  </div>
</template>
