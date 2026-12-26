<script setup lang="ts">
import { ArrowLeft, Check } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { formatDateTime } from '@/lib/format'
import { isCancellable, nextStep, type Order } from '../orders'
import { useEcommerceStore } from '../store'
import OrderStatusBadge from './OrderStatusBadge.vue'

const props = defineProps<{ order: Order }>()

const { t } = useI18n()
const router = useRouter()
const { confirm } = useConfirm()
const { setStatus } = useEcommerceStore()

const next = computed(() => nextStep(props.order.status))
/** Listeden gelindiyse süzgeçli adresine, değilse sade listeye döner. */
const listPath = computed(() => {
  const back = router.options.history.state.back
  const list = router.resolve({ name: 'ecommerce-orders' }).path
  return typeof back === 'string' && back.split('?')[0] === list ? back : list
})

function advance() {
  if (!next.value) return
  setStatus(props.order.no, next.value)
  toast.success(t(`ecommerce.order.moved.${next.value}`, { no: props.order.no }))
}

async function cancel() {
  const { no } = props.order
  const accepted = await confirm({
    title: t('ecommerce.order.cancelTitle', { no }),
    description: t('ecommerce.order.cancelDesc'),
    confirmLabel: t('ecommerce.order.cancel'),
    cancelLabel: t('ecommerce.order.keep'),
    variant: 'destructive',
  })
  if (!accepted) return
  setStatus(no, 'cancelled')
  toast.success(t('ecommerce.order.moved.cancelled', { no }))
}
</script>

<template>
  <header>
    <RouterLink
      :to="listPath"
      class="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
    >
      <ArrowLeft class="size-4" aria-hidden="true" />
      {{ $t('ecommerce.order.back') }}
    </RouterLink>
    <div class="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div>
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="text-xl font-bold tracking-tight">
            {{ $t('ecommerce.order.title', { no: order.no }) }}
          </h1>
          <OrderStatusBadge :status="order.status" />
        </div>
        <p class="text-muted-foreground mt-0.5 text-sm">
          {{ formatDateTime(order.history.new) }} · {{ $t(`ecommerce.payment.${order.payment}`) }}
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <Button v-if="isCancellable(order)" variant="outline" @click="cancel">
          {{ $t('ecommerce.order.cancel') }}
        </Button>
        <Button v-if="next" @click="advance">
          <Check />
          {{ $t(`ecommerce.order.advance.${next}`) }}
        </Button>
      </div>
    </div>
  </header>
</template>
