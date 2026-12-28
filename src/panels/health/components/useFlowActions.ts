import { toast } from 'vue-sonner'
import { panelFor } from '../data/labs'
import type { LabReport } from '../labs'
import { useHealthStore } from '../store'
import { isOpenVisit, type FlowStage, type Visit } from '../visits'
import { useHealthLabels } from './useHealthLabels'

interface Step {
  previous: Visit
  /** Aynı aşamada arkasında bekleyenler */
  followers: readonly string[]
  /** Bu adımda istenen tahlil */
  ordered?: LabReport | null
}

/** Hastanın poliklinikteki ilerleyişi; her değişiklik bildirimden geri alınabilir. */
export function useFlowActions() {
  const { t } = useI18n()
  const store = useHealthStore()
  const { doctorName, patientName } = useHealthLabels()

  /** Doktorun odasında başka hasta varsa bildirir. */
  function isRoomBusy({ id, doctorId }: Visit): boolean {
    const current = store.examOf(doctorId, id)
    if (!current) return false
    toast.error(t('health.flow.roomBusy', { doctor: doctorName(doctorId) }), {
      description: t('health.flow.roomBusyDesc', { name: patientName(current.patientId) }),
    })
    return true
  }

  /** Bildirimden sonra hasta yeniden taşınmış ya da tekrar kabul edilmişse geri alınamaz. */
  function isOutdated({ id, patientId }: Visit, after: Visit | undefined): boolean {
    const current = store.findVisit(id)
    const isMoved = current?.status !== after?.status || current?.stageAt !== after?.stageAt
    return (
      isMoved ||
      store.visits.some(
        (visit) => visit.patientId === patientId && visit.id !== id && isOpenVisit(visit),
      )
    )
  }

  function undo({ previous, followers, ordered }: Step, after: Visit | undefined) {
    if (isOutdated(previous, after)) {
      toast.error(t('health.flow.undoExpired'), {
        description: t('health.flow.undoExpiredDesc', { name: patientName(previous.patientId) }),
      })
      return
    }
    // Bu arada odaya başkası alınmış olabilir
    if (previous.status === 'exam' && isRoomBusy(previous)) return
    store.restoreVisit(previous, followers)
    if (ordered) store.cancelLab(ordered.id)
  }

  /** Taşıma yapıldıktan sonra çağrılır. */
  function notify(message: string, step: Step) {
    const after = store.findVisit(step.previous.id)
    toast.success(message, {
      action: { label: t('common.undo'), onClick: () => undo(step, after) },
    })
  }

  /** Tahlile gönderilen hastanın bekleyen isteği yoksa kendine uygun tahlil istenir. */
  function orderFor({ id, patientId, doctorId }: Visit): LabReport | null {
    const patient = store.findPatient(patientId)
    const hasPending = store.labs.some(({ visitId, resultAt }) => visitId === id && !resultAt)
    if (!patient || hasPending) return null
    return store.orderLab({
      patientId,
      doctorId,
      visitId: id,
      panel: panelFor(patient, store.today),
    })
  }

  /** Taşındıysa true döner. */
  function move(visit: Visit, stage: FlowStage, beforeId: string | null = null): boolean {
    const isSameStage = visit.status === stage
    if (!isSameStage && stage === 'exam' && isRoomBusy(visit)) return false
    const followers = store.followersOf(visit)
    store.moveVisit(visit.id, stage, beforeId)
    // Sütun içindeki sıralama bildirim gerektirmez
    if (isSameStage) return true
    const ordered = stage === 'lab' ? orderFor(visit) : null
    const name = patientName(visit.patientId)
    notify(
      ordered
        ? t('health.toast.labOrdered', { name, panel: t(`health.panel.${ordered.panel}`) })
        : t(`health.toast.${stage}`, { name }),
      { previous: visit, followers, ordered },
    )
    return true
  }

  function leave(visit: Visit) {
    const followers = store.followersOf(visit)
    store.setVisitStatus(visit.id, 'left')
    notify(t('health.toast.left', { name: patientName(visit.patientId) }), {
      previous: visit,
      followers,
    })
  }

  return { move, leave }
}
