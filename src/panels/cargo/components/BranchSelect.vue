<script setup lang="ts">
import { useCargoStore } from '../store'

/** Şube süzgeci; seçim yokken boş metin tutar. */
const model = defineModel<string>({ required: true })
const store = useCargoStore()
const items = computed(() => store.branches.map(({ id, name }) => ({ value: id, label: name })))
const selected = computed({
  get: () => model.value || null,
  set: (value) => (model.value = value ?? ''),
})
</script>

<template>
  <div>
    <SearchSelect
      v-model="selected"
      :items="items"
      :placeholder="$t('cargo.courier.allBranches')"
      clearable
    />
  </div>
</template>
