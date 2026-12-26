<script setup lang="ts">
import { formatCurrency, formatDate } from '@/lib/format'
import { PAYERS, SERVICES, type ShipmentDraft } from '../shipments'
import { useCargoStore } from '../store'
import { useShipmentForm } from './useShipmentForm'

const emit = defineEmits<{ save: [draft: ShipmentDraft] }>()

const store = useCargoStore()
const { fromId, toId, address, service, payer, errors, quote, submit } = useShipmentForm((draft) =>
  emit('save', draft),
)
const branchItems = computed(() =>
  store.branches.map(({ id, name }) => ({ value: id, label: name })),
)
</script>

<template>
  <form class="flex min-h-0 flex-1 flex-col" novalidate @submit="submit">
    <div class="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-4">
      <fieldset class="space-y-4">
        <legend class="mb-3 text-sm font-semibold">{{ $t('cargo.shipment.sender') }}</legend>
        <FormField name="senderName" :label="$t('cargo.shipment.name')" />
        <FormField
          name="senderPhone"
          type="tel"
          placeholder="05xx xxx xx xx"
          :label="$t('cargo.shipment.phone')"
        />
        <div class="space-y-1.5">
          <Label for="shipment-from">{{ $t('cargo.form.from') }}</Label>
          <SearchSelect
            id="shipment-from"
            v-model="fromId"
            :items="branchItems"
            :placeholder="$t('cargo.form.branchPlaceholder')"
            :invalid="!!errors.fromId"
          />
          <p v-if="errors.fromId" class="text-destructive text-xs">{{ errors.fromId }}</p>
        </div>
      </fieldset>
      <fieldset class="space-y-4">
        <legend class="mb-3 text-sm font-semibold">{{ $t('cargo.shipment.recipient') }}</legend>
        <FormField name="recipientName" :label="$t('cargo.shipment.name')" />
        <FormField
          name="recipientPhone"
          type="tel"
          placeholder="05xx xxx xx xx"
          :label="$t('cargo.shipment.phone')"
        />
        <div class="space-y-1.5">
          <Label for="shipment-to">{{ $t('cargo.form.to') }}</Label>
          <SearchSelect
            id="shipment-to"
            v-model="toId"
            :items="branchItems"
            :placeholder="$t('cargo.form.branchPlaceholder')"
            :invalid="!!errors.toId"
          />
          <p v-if="errors.toId" class="text-destructive text-xs">{{ errors.toId }}</p>
        </div>
        <div class="space-y-1.5">
          <Label for="shipment-address">{{ $t('cargo.shipment.address') }}</Label>
          <TextArea
            id="shipment-address"
            v-model="address"
            rows="2"
            :aria-invalid="!!errors.address"
          />
          <p v-if="errors.address" class="text-destructive text-xs">{{ errors.address }}</p>
        </div>
      </fieldset>
      <fieldset class="space-y-4">
        <legend class="mb-3 text-sm font-semibold">{{ $t('cargo.shipment.parcel') }}</legend>
        <FormField name="weight" inputmode="decimal" :label="$t('cargo.form.weight')" />
        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-1.5">
            <Label for="shipment-service">{{ $t('cargo.shipment.service') }}</Label>
            <Select v-model="service">
              <SelectTrigger id="shipment-service" class="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in SERVICES" :key="item" :value="item">
                  {{ $t(`cargo.service.${item}`) }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-1.5">
            <Label for="shipment-payer">{{ $t('cargo.form.payer') }}</Label>
            <Select v-model="payer">
              <SelectTrigger id="shipment-payer" class="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in PAYERS" :key="item" :value="item">
                  {{ $t(`cargo.payer.${item}`) }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </fieldset>
    </div>
    <div class="flex items-center justify-between gap-3 border-t p-4">
      <div class="min-w-0 text-sm">
        <template v-if="quote">
          <p class="text-lg leading-tight font-bold tabular-nums">
            {{ formatCurrency(quote.price) }}
          </p>
          <p class="text-muted-foreground text-xs">
            {{ $t('cargo.shipment.promisedOn', { date: formatDate(quote.promisedAt) }) }}
          </p>
        </template>
        <p v-else class="text-muted-foreground text-xs">{{ $t('cargo.form.quoteHint') }}</p>
      </div>
      <Button type="submit">{{ $t('cargo.form.create') }}</Button>
    </div>
  </form>
</template>
