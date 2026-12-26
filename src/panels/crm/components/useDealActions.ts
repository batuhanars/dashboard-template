import { toast } from 'vue-sonner'
import type { Deal, DealStage, LossReason } from '../deals'
import { useCrmStore } from '../store'

/** Fırsatın sonuçlanması ve adımların tamamlanması; hepsi bildirimden geri alınabilir. */
export function useDealActions() {
  const { t } = useI18n()
  const store = useCrmStore()

  const undoable = (previous: Deal) => ({
    action: { label: t('common.undo'), onClick: () => store.update(previous.id, previous) },
  })

  function move(id: string, stage: DealStage, beforeId: string | null = null) {
    const previous = store.find(id)
    if (!previous) return
    store.move(id, stage, beforeId)
    if (stage === 'won' && previous.stage !== 'won')
      toast.success(t('crm.toast.won', { company: previous.company.name }), undoable(previous))
  }

  function lose(deal: Deal, reason: LossReason) {
    store.lose(deal.id, reason)
    toast(t('crm.toast.lost', { company: deal.company.name }), {
      description: t(`crm.loss.${reason}`),
      ...undoable(deal),
    })
  }

  function completeStep(deal: Deal) {
    store.update(deal.id, { nextStep: null })
    toast.success(t('crm.toast.stepDone', { company: deal.company.name }), undoable(deal))
  }

  return { move, lose, completeStep }
}
