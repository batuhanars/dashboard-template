<script setup lang="ts">
import { formatCurrency } from '@/lib/format'
import AppointmentForm from './AppointmentForm.vue'
import type { AppointmentEditor } from './useAppointmentEditor'

const props = defineProps<{ editor: AppointmentEditor }>()
const { open, editing, draft } = props.editor
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{ $t(editing ? 'booking.form.edit' : 'booking.form.new') }}</SheetTitle>
        <SheetDescription v-if="editing">
          <RouterLink
            :to="{ name: 'booking-client', params: { id: editing.client.id } }"
            class="text-primary font-medium hover:underline"
            @click="open = false"
          >
            {{ editing.client.name }}
          </RouterLink>
          {{ ` · ${editing.client.phone} · ${formatCurrency(editing.price)}` }}
        </SheetDescription>
        <SheetDescription v-else>{{ $t('booking.form.newDesc') }}</SheetDescription>
      </SheetHeader>
      <AppointmentForm
        :initial="draft"
        :editing-id="editing?.id"
        @save="editor.save"
        @cancel="open = false"
      />
    </SheetContent>
  </Sheet>
</template>
