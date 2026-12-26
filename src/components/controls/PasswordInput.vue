<script setup lang="ts">
import { Eye, EyeOff } from 'lucide-vue-next'

/** Göster/gizle düğmeli şifre kutusu; `id`, `placeholder` gibi öznitelikler kutuya geçer. */
defineOptions({ inheritAttrs: false })
defineProps<{ disabled?: boolean }>()
const model = defineModel<string>({ required: true })
const visible = ref(false)
</script>

<template>
  <div class="relative">
    <Input
      v-bind="$attrs"
      :model-value="model"
      :type="visible ? 'text' : 'password'"
      :disabled="disabled"
      autocapitalize="off"
      spellcheck="false"
      class="pr-10"
      @update:model-value="model = String($event)"
    />
    <button
      type="button"
      class="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-md outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50"
      :disabled="disabled"
      :aria-label="$t(visible ? 'common.hidePassword' : 'common.showPassword')"
      @click="visible = !visible"
    >
      <component :is="visible ? EyeOff : Eye" class="size-4" />
    </button>
  </div>
</template>
