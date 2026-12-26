<script setup lang="ts">
import { ArrowLeft, CircleCheck, RotateCcw } from 'lucide-vue-next'
import { foldedByDefault } from '@/lib/tickets'
import type { Ticket, TicketMessage, TicketStatus } from '@/lib/tickets'
import TicketsCustomer from './TicketsCustomer.vue'
import TicketsMessage from './TicketsMessage.vue'
import TicketsReply from './TicketsReply.vue'
import TicketsStatus from './TicketsStatus.vue'

const props = defineProps<{
  ticket: Ticket
  subject: string
  bodyOf: (message: TicketMessage) => string
}>()
const emit = defineEmits<{ reply: [options: { close: boolean }]; status: [status: TicketStatus] }>()
const draft = defineModel<string>('draft', { required: true })

const { t } = useI18n()
const root = useTemplateRef<HTMLElement>('root')

// Katlama açılışta bir kez kurulur: sonradan eklenen ileti okunanları katlayıp yerinden oynatmaz
const folded = ref<ReadonlySet<string>>(foldedByDefault(props.ticket.messages))
const canExpandAll = computed(() => folded.value.size > 0)

function toggle(id: string) {
  const others = [...folded.value].filter((other) => other !== id)
  folded.value = new Set(folded.value.has(id) ? others : [...others, id])
}

const teamName = computed(() => t('uiKit.tickets.teamName'))
const senderOf = ({ author }: TicketMessage) =>
  author === 'team' ? teamName.value : props.ticket.customer.name
const recipientOf = ({ author }: TicketMessage) =>
  author === 'team' ? props.ticket.customer.name : teamName.value

onMounted(() => root.value?.closest('main')?.scrollTo({ top: 0 }))
</script>

<template>
  <div ref="root" class="space-y-5">
    <RouterLink
      :to="{ query: {} }"
      class="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm"
    >
      <ArrowLeft class="size-4" aria-hidden="true" />
      {{ $t('uiKit.tickets.back') }}
    </RouterLink>

    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0">
        <h1 class="text-xl font-bold tracking-tight wrap-anywhere">{{ subject }}</h1>
        <div class="mt-1.5 flex flex-wrap items-center gap-2">
          <TicketsStatus :status="ticket.status" />
          <span class="text-muted-foreground text-xs">
            #{{ ticket.no }} · {{ $t(`uiKit.tickets.category.${ticket.category}`) }}
          </span>
        </div>
      </div>
      <Button
        v-if="ticket.status === 'closed'"
        variant="outline"
        @click="emit('status', 'waiting')"
      >
        <RotateCcw />
        {{ $t('uiKit.tickets.reopen') }}
      </Button>
      <Button v-else variant="outline" @click="emit('status', 'closed')">
        <CircleCheck />
        {{ $t('uiKit.tickets.close') }}
      </Button>
    </div>

    <div class="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <PanelCard flush content-class="overflow-hidden rounded-xl">
        <div
          v-if="canExpandAll"
          class="text-muted-foreground flex items-center justify-between border-b px-4 py-2 text-xs sm:px-5"
        >
          {{ $t('uiKit.tickets.foldedCount', { count: folded.size }) }}
          <Button variant="ghost" size="sm" @click="folded = new Set()">
            {{ $t('uiKit.tickets.expandAll') }}
          </Button>
        </div>
        <ol class="divide-y">
          <TicketsMessage
            v-for="message in ticket.messages"
            :key="message.id"
            :message="message"
            :body="bodyOf(message)"
            :sender="senderOf(message)"
            :recipient="recipientOf(message)"
            :folded="folded.has(message.id)"
            @toggle="toggle(message.id)"
          />
        </ol>
        <TicketsReply
          v-model="draft"
          :recipient="ticket.customer.name"
          @send="emit('reply', $event)"
        />
      </PanelCard>
      <TicketsCustomer :customer="ticket.customer" />
    </div>
  </div>
</template>
