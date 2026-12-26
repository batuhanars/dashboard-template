<script setup lang="ts">
import { EllipsisVertical, Pencil } from 'lucide-vue-next'
import type { Appointment } from '../appointments'
import { useAppointmentActions } from './useAppointmentActions'

const props = defineProps<{ appointment: Appointment }>()
const emit = defineEmits<{ edit: [id: string] }>()

const { actionsOf, apply } = useAppointmentActions()
const actions = computed(() => actionsOf(props.appointment))
/** İptal öne çıkarılmaz, yalnızca menüde durur. */
const primary = computed(() => actions.value.find(({ status }) => status !== 'cancelled'))
const others = computed(() => actions.value.filter((action) => action !== primary.value))
</script>

<template>
  <div class="flex items-center justify-end gap-1">
    <Button
      v-if="primary"
      size="sm"
      variant="outline"
      :aria-label="`${$t(`booking.action.${primary.status}`)}: ${appointment.client.name}`"
      @click="apply(appointment, primary.status)"
    >
      <component :is="primary.icon" />{{ $t(`booking.action.${primary.status}`) }}
    </Button>
    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button
          variant="ghost"
          size="icon-sm"
          :aria-label="$t('booking.list.actionsOf', { name: appointment.client.name })"
        >
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" class="w-44">
        <DropdownMenuItem @select="emit('edit', appointment.id)">
          <Pencil />{{ $t('booking.action.edit') }}
        </DropdownMenuItem>
        <DropdownMenuItem
          v-for="action in others"
          :key="action.status"
          :variant="action.status === 'cancelled' ? 'destructive' : 'default'"
          @select="apply(appointment, action.status)"
        >
          <component :is="action.icon" />{{ $t(`booking.action.${action.status}`) }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
</template>
