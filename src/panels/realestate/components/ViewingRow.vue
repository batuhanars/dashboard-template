<script setup lang="ts">
import { ChevronDown, Ellipsis } from 'lucide-vue-next'
import dayjs from 'dayjs'
import { useRealEstateStore } from '../store'
import { RESULTS, type Outcome, type Viewing } from '../viewings'
import { useListingText } from './useListingText'
import { useUndoable } from './useUndoable'
import ViewingBadge from './ViewingBadge.vue'

const props = defineProps<{ viewing: Viewing }>()
defineEmits<{ reschedule: [] }>()

const { t } = useI18n()
const store = useRealEstateStore()
const run = useUndoable()
const { priceText } = useListingText()

const request = computed(() => store.findRequest(props.viewing.requestId))
const listing = computed(() => store.findListing(props.viewing.listingId))
const isPast = computed(() => props.viewing.at < store.now)

const finish = (outcome: Outcome) =>
  run(
    t(`realestate.toast.${outcome === 'cancelled' ? 'viewingCancelled' : 'outcome'}`, {
      name: request.value?.name ?? '',
      outcome: t(`realestate.outcome.${outcome}`),
    }),
    () => store.setOutcome(props.viewing.id, outcome),
  )
</script>

<template>
  <li class="flex flex-wrap items-center gap-x-4 gap-y-2.5 px-5 py-3 text-sm sm:flex-nowrap">
    <span class="w-12 shrink-0 text-base font-semibold tabular-nums">
      {{ dayjs(viewing.at).format('HH:mm') }}
    </span>
    <div class="min-w-0 flex-1 max-sm:basis-[calc(100%-4rem)]">
      <p v-if="request" class="truncate font-medium">
        <RouterLink
          :to="{ name: 'realestate-requests', query: { id: request.id } }"
          class="hover:underline"
        >
          {{ request.name }}
        </RouterLink>
        <span class="text-muted-foreground ml-1 text-xs font-normal">· {{ request.phone }}</span>
      </p>
      <p v-if="listing" class="text-muted-foreground truncate text-xs">
        <RouterLink
          :to="{ name: 'realestate-listing', params: { no: listing.no } }"
          class="text-primary hover:underline"
        >
          {{ listing.title }}
        </RouterLink>
        · {{ priceText(listing.price, listing.purpose) }}
      </p>
    </div>
    <span class="text-muted-foreground w-28 shrink-0 truncate text-xs max-sm:order-1">
      {{ store.agentName(viewing.agentId) }}
    </span>
    <div
      class="flex shrink-0 items-center justify-end gap-1.5 max-sm:order-2 max-sm:flex-1 sm:w-44"
    >
      <DropdownMenu v-if="!viewing.outcome && isPast">
        <DropdownMenuTrigger as-child>
          <Button size="sm">{{ $t('realestate.viewing.enterResult') }}<ChevronDown /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem v-for="result in RESULTS" :key="result" @select="finish(result)">
            {{ $t(`realestate.outcome.${result}`) }}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ViewingBadge v-else :viewing="viewing" />
      <DropdownMenu v-if="!viewing.outcome && !isPast">
        <DropdownMenuTrigger as-child>
          <Button variant="ghost" size="icon-sm" :aria-label="$t('common.actions')">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem @select="$emit('reschedule')">
            {{ $t('realestate.viewing.reschedule') }}
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" @select="finish('cancelled')">
            {{ $t('realestate.viewing.cancel') }}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </li>
</template>
