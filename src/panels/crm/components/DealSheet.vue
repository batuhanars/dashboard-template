<script setup lang="ts">
import { isOpenDeal } from '../deals'
import DealForm from './DealForm.vue'
import type { DealEditor } from './useDealEditor'

const props = defineProps<{ editor: DealEditor }>()
const { open, editing, draft } = props.editor
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>{{ editing ? editing.company.name : $t('crm.form.new') }}</SheetTitle>
        <SheetDescription>
          {{
            editing
              ? `${editing.company.contact.name} · ${editing.company.contact.phone}`
              : $t('crm.form.newDesc')
          }}
        </SheetDescription>
        <div v-if="editing" class="text-primary flex gap-4 text-xs font-medium">
          <RouterLink
            :to="{ name: 'crm-customer', params: { id: editing.company.id } }"
            class="hover:underline"
            @click="open = false"
          >
            {{ $t('crm.action.openCompany') }}
          </RouterLink>
          <RouterLink
            v-if="isOpenDeal(editing)"
            :to="{ name: 'crm-quote-new', query: { deal: editing.id } }"
            class="hover:underline"
          >
            {{ $t('crm.action.prepareQuote') }}
          </RouterLink>
        </div>
      </SheetHeader>
      <DealForm :initial="draft" @save="editor.save" @cancel="open = false" />
    </SheetContent>
  </Sheet>
</template>
