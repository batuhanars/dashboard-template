<script setup lang="ts">
import { CircleX, Hourglass } from 'lucide-vue-next'
import { formatCurrency, formatDayMonth, initials } from '@/lib/format'
import {
  BOARD_STAGES,
  LOSS_REASONS,
  isOpenDeal,
  stageDotClass,
  type BoardStage,
  type Deal,
  type LossReason,
} from '../deals'
import { daysSince } from '../stats'
import { useCrmStore } from '../store'
import StepLabel from './StepLabel.vue'

/** Bu kadar gündür aynı aşamadaysa kartta belirtilir. */
const STALE_DAYS = 10

const props = defineProps<{ deal: Deal; isFirst: boolean; isLast: boolean }>()
const emit = defineEmits<{
  edit: []
  shift: [direction: 'up' | 'down']
  send: [stage: BoardStage]
  lose: [reason: LossReason]
}>()

const { t } = useI18n()
const store = useCrmStore()

const isOpen = computed(() => isOpenDeal(props.deal))
const owner = computed(() => store.reps.find(({ id }) => id === props.deal.ownerId)?.name ?? '')
const waitingDays = computed(() => daysSince(props.deal.stageSince, store.today))
const targets = computed(() =>
  BOARD_STAGES.filter((stage) => stage !== props.deal.stage).map((stage) => ({
    id: stage,
    label: t(`crm.stage.${stage}`),
    dotClass: stageDotClass[stage],
  })),
)
</script>

<template>
  <article class="bg-card rounded-lg border p-3 shadow-xs">
    <div class="flex items-start gap-2">
      <button
        type="button"
        class="group focus-visible:ring-ring/50 min-w-0 flex-1 rounded-sm text-left outline-none focus-visible:ring-3"
        @click="emit('edit')"
      >
        <span class="block text-sm font-semibold wrap-anywhere group-hover:underline">
          {{ deal.company.name }}
        </span>
        <span class="text-muted-foreground block text-xs">
          {{ $t(`crm.product.${deal.product}`) }}
        </span>
      </button>
      <KanbanCardMenu
        :title="deal.company.name"
        :targets="targets"
        :is-first="isFirst"
        :is-last="isLast"
        @shift="emit('shift', $event)"
        @send="emit('send', $event)"
      >
        <DropdownMenuSub>
          <DropdownMenuSubTrigger class="gap-2">
            <CircleX class="text-destructive size-4" />
            {{ $t('crm.stage.lost') }}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem
              v-for="reason in LOSS_REASONS"
              :key="reason"
              @select="emit('lose', reason)"
            >
              {{ $t(`crm.loss.${reason}`) }}
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </KanbanCardMenu>
    </div>

    <div class="mt-2.5 flex items-center gap-2">
      <p class="text-sm font-semibold tabular-nums">{{ formatCurrency(deal.value) }}</p>
      <span
        v-if="isOpen && waitingDays > STALE_DAYS"
        class="text-warning inline-flex items-center gap-1 text-xs font-medium tabular-nums"
        :data-tip="$t('crm.board.waiting', { count: waitingDays })"
      >
        <Hourglass class="size-3" aria-hidden="true" />
        {{ $t('crm.board.days', { count: waitingDays }) }}
        <span class="sr-only">{{ $t('crm.board.waiting', { count: waitingDays }) }}</span>
      </span>
      <span
        class="bg-primary/10 text-primary ml-auto flex size-6 items-center justify-center rounded-full text-[0.625rem] font-semibold"
        :data-tip="owner"
      >
        <span aria-hidden="true">{{ initials(owner) }}</span>
        <span class="sr-only">{{ owner }}</span>
      </span>
    </div>

    <p class="text-muted-foreground mt-2 border-t pt-2 text-xs">
      <template v-if="deal.closedAt">
        {{ $t('crm.board.closedOn', { date: formatDayMonth(deal.closedAt) }) }}
      </template>
      <StepLabel v-else-if="deal.nextStep" :step="deal.nextStep" />
      <template v-else>{{ $t('crm.board.noStep') }}</template>
    </p>
  </article>
</template>
