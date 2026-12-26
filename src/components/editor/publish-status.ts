import type { Tone } from '@/lib/tones'

export type PublishStatus = 'draft' | 'review' | 'scheduled' | 'published'

export const PUBLISH_TONES: Record<PublishStatus, Tone> = {
  draft: 'neutral',
  review: 'warning',
  scheduled: 'info',
  published: 'success',
}
