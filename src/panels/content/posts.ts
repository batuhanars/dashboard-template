import type { PublishStatus } from '@/components/editor/publish-status'

export const CATEGORIES = ['guide', 'decor', 'news', 'campaign'] as const
export type Category = (typeof CATEGORIES)[number]
/** Zamanlanmış yazı ayrı bir durum değildir: yayındadır, tarihi gelmemiştir. */
export type PostState = 'draft' | 'review' | 'published'

export interface Author {
  id: string
  name: string
}
export interface Post {
  id: string
  title: string
  slug: string
  html: string
  summary: string
  category: Category
  tags: string[]
  authorId: string
  coverId: string | null
  state: PostState
  /** Yayına girdiği ya da gireceği an; taslakta düşünülen tarih */
  publishAt: string | null
  updatedAt: string
  /** Günlük okunma; ilki bugün, sonrakiler geriye doğru */
  views: readonly number[]
}
export type PostDraft = Pick<
  Post,
  'title' | 'slug' | 'html' | 'summary' | 'category' | 'tags' | 'authorId' | 'coverId'
>

/** Yazının yanında görünen durum; zamanlanmış olanı store tarihe bakarak ayırır. */
export type PostRow = Post & { status: PublishStatus; reads: number }

/** Zamanlanan yazılar sabah bu saatte çıkar. */
export const PUBLISH_HOUR = 9
/** Okunmalar son bu kadar günle, önceki aynı süreye göre gösterilir. */
export const READ_DAYS = 30

export const viewsIn = ({ views }: Post, from: number, to: number): number =>
  views.slice(from, to).reduce((sum, value) => sum + value, 0)
