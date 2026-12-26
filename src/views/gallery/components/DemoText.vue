<script setup lang="ts">
import { Mail } from 'lucide-vue-next'

const id = useId()
const note = ref('')
const wrong = ref('ayse@ornek')
</script>

<template>
  <div class="grid items-start gap-4 sm:grid-cols-2">
    <div class="space-y-1.5">
      <Label :for="`${id}-name`">{{ $t('users.columns.name') }}</Label>
      <Input :id="`${id}-name`" :placeholder="$t('gallery.forms.namePlaceholder')" />
    </div>
    <div class="space-y-1.5">
      <Label :for="`${id}-disabled`">{{ $t('gallery.forms.disabled') }}</Label>
      <Input :id="`${id}-disabled`" disabled model-value="PRJ-2026-001" />
    </div>
    <div class="space-y-1.5">
      <Label :for="`${id}-icon`">{{ $t('gallery.state.withIcon') }}</Label>
      <div class="relative">
        <Mail
          class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input :id="`${id}-icon`" type="email" class="pl-9" placeholder="ornek@eposta.com" />
      </div>
    </div>
    <div class="space-y-1.5">
      <Label :for="`${id}-wrong`">{{ $t('gallery.state.invalid') }}</Label>
      <Input
        :id="`${id}-wrong`"
        v-model="wrong"
        aria-invalid="true"
        :aria-describedby="`${id}-error`"
      />
      <p :id="`${id}-error`" class="text-destructive text-xs">{{ $t('validation.email') }}</p>
    </div>
    <div class="space-y-1.5 sm:col-span-2">
      <Label :for="`${id}-note`">{{ $t('gallery.demo.note') }}</Label>
      <TextArea
        :id="`${id}-note`"
        v-model="note"
        rows="3"
        :placeholder="$t('gallery.demo.notePlaceholder')"
      />
    </div>
  </div>
</template>
