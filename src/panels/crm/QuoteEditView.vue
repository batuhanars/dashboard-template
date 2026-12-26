<script setup lang="ts">
import dayjs from 'dayjs'
import { FileX } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import QuoteForm from './components/QuoteForm.vue'
import { VALID_DAYS, type QuoteDraft } from './quotes'
import { useCrmStore } from './store'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useCrmStore()

const no = computed(() => (typeof route.params.no === 'string' ? route.params.no : null))
/** Yalnızca taslak düzenlenir; gönderilenin kopyası çıkarılır. */
const draft = computed<QuoteDraft | null>(() => {
  if (no.value) {
    const quote = store.findQuote(no.value)
    return quote?.status === 'draft' ? quote : null
  }
  return {
    dealId: store.find(String(route.query.deal ?? ''))?.id ?? '',
    validUntil: dayjs(store.today).add(VALID_DAYS, 'day').format('YYYY-MM-DD'),
    lines: [],
    discount: 0,
    note: '',
  }
})

function save(values: QuoteDraft) {
  if (no.value) store.updateQuote(no.value, values)
  const saved = no.value ?? store.addQuote(values)
  toast.success(t('crm.toast.quoteSaved', { no: saved }))
  // Kaydedilen formun adresi geçmişte kalmaz: geri tuşu listeye döner
  router.replace({ name: 'crm-quote', params: { no: saved } })
}

const cancel = () =>
  router.push(no.value ? { name: 'crm-quote', params: { no: no.value } } : { name: 'crm-quotes' })
</script>

<template>
  <div v-if="draft" class="space-y-5">
    <header>
      <BackLink to="crm-quotes">{{ $t('crm.quote.back') }}</BackLink>
      <h1 class="mt-3 text-xl font-bold tracking-tight">
        {{ no ? $t('crm.quote.editTitle', { no }) : $t('crm.quote.new') }}
      </h1>
      <p class="text-muted-foreground mt-0.5 text-sm">{{ $t('crm.quote.formDesc') }}</p>
    </header>
    <QuoteForm :key="no ?? 'new'" :initial="draft" @save="save" @cancel="cancel" />
  </div>
  <PanelCard v-else>
    <EmptyState
      :icon="FileX"
      :title="$t('crm.quote.notEditable')"
      :description="$t('crm.quote.notEditableDesc')"
    >
      <Button as-child variant="outline" size="sm">
        <RouterLink :to="{ name: 'crm-quotes' }">{{ $t('crm.quote.back') }}</RouterLink>
      </Button>
    </EmptyState>
  </PanelCard>
</template>
