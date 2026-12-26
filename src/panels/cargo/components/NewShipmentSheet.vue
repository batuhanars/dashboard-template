<script setup lang="ts">
import { toast } from 'vue-sonner'
import { trackingText, type ShipmentDraft } from '../shipments'
import { useCargoStore } from '../store'
import ShipmentForm from './ShipmentForm.vue'

const open = defineModel<boolean>('open', { required: true })

const { t } = useI18n()
const router = useRouter()
const store = useCargoStore()

/** Kayıttan sonra gönderinin sayfası açılır: takip numarası orada. */
function save(draft: ShipmentDraft) {
  const { no } = store.create(draft)
  open.value = false
  toast.success(t('cargo.toast.accepted', { no: trackingText(no) }))
  return router.push({ name: 'cargo-shipment', params: { no } })
}
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full gap-0 sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{ $t('cargo.shipment.new') }}</SheetTitle>
        <SheetDescription>{{ $t('cargo.form.desc') }}</SheetDescription>
      </SheetHeader>
      <ShipmentForm @save="save" />
    </SheetContent>
  </Sheet>
</template>
