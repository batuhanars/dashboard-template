<script setup lang="ts">
import { toast } from 'vue-sonner'

const SIZES = ['sm', 'md', 'lg'] as const
const { t } = useI18n()
const id = useId()
const isOpen = ref(false)
const size = ref<(typeof SIZES)[number]>('md')
const email = ref('')

function show(next: (typeof SIZES)[number]) {
  size.value = next
  isOpen.value = true
}
function invite() {
  isOpen.value = false
  toast.success(t('gallery.demo.invite.sent', { email: email.value }))
  email.value = ''
}
</script>

<template>
  <div class="flex flex-wrap content-start gap-2">
    <Button v-for="item in SIZES" :key="item" variant="outline" @click="show(item)">
      {{ $t(`gallery.demo.modalSize.${item}`) }}
    </Button>
    <ModalDialog
      v-model:open="isOpen"
      :size="size"
      :title="$t('gallery.demo.invite.title')"
      :description="$t('gallery.demo.invite.desc')"
    >
      <form :id="`${id}-form`" class="space-y-1.5" @submit.prevent="invite">
        <Label :for="`${id}-email`">{{ $t('users.columns.email') }}</Label>
        <Input
          :id="`${id}-email`"
          v-model="email"
          type="email"
          required
          placeholder="ornek@eposta.com"
        />
      </form>
      <template #footer="{ close }">
        <Button variant="outline" @click="close">{{ $t('common.cancel') }}</Button>
        <Button type="submit" :form="`${id}-form`">{{ $t('gallery.demo.invite.send') }}</Button>
      </template>
    </ModalDialog>
  </div>
</template>
