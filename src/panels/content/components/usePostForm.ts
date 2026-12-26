import dayjs from 'dayjs'
import { toast } from 'vue-sonner'
import type { PublishStatus } from '@/components/editor/publish-status'
import { useArticleForm } from '@/components/editor/useArticleForm'
import { PUBLISH_HOUR, type Post, type PostDraft, type PostState } from '../posts'
import { useContentStore } from '../store'

type Form = PostDraft & { publishOn: string | null }

/** Kayıtlı yazının (yoksa boş yazının) düzenleme formu. */
export function usePostForm(id?: string) {
  const { t } = useI18n()
  const router = useRouter()
  const store = useContentStore()

  const post = computed<Post | undefined>(() => (id ? store.findPost(id) : undefined))
  const status = computed<PublishStatus>(() => (post.value ? store.statusOf(post.value) : 'draft'))
  const plannedDay = (at?: string | null) =>
    at && dayjs(at).isAfter(dayjs()) ? dayjs(at).format('YYYY-MM-DD') : null

  const form = useArticleForm<Form>(
    {
      title: post.value?.title ?? '',
      slug: post.value?.slug ?? '',
      html: post.value?.html ?? '',
      summary: post.value?.summary ?? '',
      category: post.value?.category ?? 'guide',
      tags: [...(post.value?.tags ?? [])],
      authorId: post.value?.authorId ?? store.authors[0]?.id ?? '',
      coverId: post.value?.coverId ?? null,
      publishOn: plannedDay(post.value?.publishAt),
    },
    !!post.value,
  )
  useUnsavedGuard(form.isDirty)

  function publishAt(): string | null {
    // Yayındaki yazı güncellenince ilk yayın tarihi değişmez
    if (status.value === 'published') return post.value?.publishAt ?? null
    const day = form.article.value.publishOn
    return day ? dayjs(day).hour(PUBLISH_HOUR).toISOString() : null
  }

  /** Eksik alan varsa kaydetmez ve `false` döner. */
  function save(state: PostState): boolean {
    if (!form.validate()) return false
    const before = status.value
    const wasLive = before === 'published'
    const { publishOn: _, tags, ...draft } = form.article.value
    const at = wasLive && state !== 'published' ? null : publishAt()
    const saved = store.savePost({ ...draft, tags: [...tags] }, state, at, id)
    form.article.value.slug = saved.slug
    form.markSaved()
    const after = store.statusOf(saved)
    const isUpdate = before === after && after !== 'draft'
    toast.success(t(`content.posts.saved.${isUpdate ? 'updated' : after}`))
    if (!id) void router.replace({ name: 'content-post', params: { id: saved.id } })
    return true
  }

  return { ...form, post, status, save }
}
