<script setup lang="ts">
import { isOpenOrder } from '../orders'
import OrderForm from './OrderForm.vue'
import type { OrderEditor } from './useOrderEditor'

const props = defineProps<{ editor: OrderEditor }>()
const { open, editing, draft } = props.editor
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full gap-0 sm:max-w-md">
      <SheetHeader>
        <SheetTitle>
          {{
            editing ? $t('restaurant.order.edit', { no: editing.no }) : $t('restaurant.order.new')
          }}
        </SheetTitle>
        <SheetDescription>{{ $t('restaurant.order.formDesc') }}</SheetDescription>
      </SheetHeader>
      <OrderForm
        :initial="draft"
        :is-new="!editing"
        :cancellable="!!editing && isOpenOrder(editing)"
        @save="editor.save"
        @cancel-order="editor.cancelOrder"
      />
    </SheetContent>
  </Sheet>
</template>
