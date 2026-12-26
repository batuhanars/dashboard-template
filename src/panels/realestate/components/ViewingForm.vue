<script setup lang="ts">
import type { ViewingDraft } from '../viewings'
import ChoiceSelect from './ChoiceSelect.vue'
import { useChoices } from './useChoices'
import { TIMES, useViewingForm } from './useViewingForm'

const props = defineProps<{ initial: Partial<ViewingDraft>; editingId?: string }>()
const emit = defineEmits<{ save: [draft: ViewingDraft]; cancel: [] }>()

const { agents } = useChoices()
const form = useViewingForm(props.initial, props.editingId, (draft) => emit('save', draft))
const { requestId, listingId, agentId, date, time, minDate } = form
const { requestItems, listingItems, errors } = form
const timeItems = TIMES.map((value) => ({ value, label: value }))
</script>

<template>
  <form class="min-h-0 flex-1 overflow-y-auto" novalidate @submit.prevent="form.submit">
    <div class="space-y-4 px-4 pb-2">
      <div class="space-y-1.5">
        <Label for="viewing-request">{{ $t('realestate.viewing.client') }}</Label>
        <SearchSelect
          id="viewing-request"
          v-model="requestId"
          :items="requestItems"
          :placeholder="$t('realestate.viewing.clientPlaceholder')"
          :invalid="!!errors.request"
          :disabled="!!editingId"
        />
        <p v-if="errors.request" class="text-destructive text-xs">{{ errors.request }}</p>
      </div>
      <div class="space-y-1.5">
        <Label for="viewing-listing">{{ $t('realestate.viewing.listing') }}</Label>
        <SearchSelect
          id="viewing-listing"
          v-model="listingId"
          :items="listingItems"
          :placeholder="$t('realestate.viewing.listingPlaceholder')"
          :invalid="!!errors.listing"
          :disabled="!!editingId"
        />
        <p v-if="errors.listing" class="text-destructive text-xs">{{ errors.listing }}</p>
      </div>
      <ChoiceSelect
        id="viewing-agent"
        v-model="agentId"
        :label="$t('realestate.agent')"
        :items="agents"
      />
      <div>
        <div class="grid grid-cols-[minmax(0,1fr)_7rem] items-start gap-3">
          <div class="space-y-1.5">
            <Label for="viewing-date">{{ $t('realestate.viewing.date') }}</Label>
            <DatePicker id="viewing-date" v-model="date" :min="minDate" class="w-full" />
          </div>
          <ChoiceSelect
            id="viewing-time"
            v-model="time"
            :label="$t('realestate.viewing.time')"
            :items="timeItems"
          />
        </div>
        <p v-if="errors.time" class="text-destructive mt-1.5 text-xs">{{ errors.time }}</p>
      </div>
    </div>
    <div class="flex justify-end gap-2 p-4">
      <Button type="button" variant="outline" @click="emit('cancel')">
        {{ $t('common.cancel') }}
      </Button>
      <Button type="submit">
        {{ $t(editingId ? 'realestate.viewing.move' : 'realestate.viewing.planShort') }}
      </Button>
    </div>
  </form>
</template>
