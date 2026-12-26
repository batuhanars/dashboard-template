import dayjs from 'dayjs'
import type { Tone } from '@/lib/tones'

/** Gösterimden sonra girilebilecek sonuçlar */
export const RESULTS = ['offer', 'interested', 'notInterested', 'noShow'] as const
export type Outcome = (typeof RESULTS)[number] | 'cancelled'

export interface ViewingDraft {
  listingId: string
  requestId: string
  agentId: string
  at: string
}

export interface Viewing extends ViewingDraft {
  id: string
  /** Sonuç girilene kadar boş */
  outcome: Outcome | null
}

export const outcomeTone: Record<Outcome, Tone> = {
  offer: 'success',
  interested: 'info',
  notInterested: 'neutral',
  noShow: 'danger',
  cancelled: 'neutral',
}

/** Bir gösterime yol dahil ayrılan süre, dakika */
const SLOT_MINUTES = 60

/** Danışmanın aynı saatlerdeki başka gösterimi */
export const findClash = (
  viewings: readonly Viewing[],
  { agentId, at }: Pick<ViewingDraft, 'agentId' | 'at'>,
  exceptId?: string,
): Viewing | undefined =>
  viewings.find(
    (viewing) =>
      viewing.id !== exceptId &&
      viewing.agentId === agentId &&
      viewing.outcome === null &&
      Math.abs(dayjs(viewing.at).diff(at, 'minute')) < SLOT_MINUTES,
  )
