import { toast } from 'vue-sonner'
import type { PublishStatus } from '@/components/editor/publish-status'
import { useArticleForm } from '@/components/editor/useArticleForm'
import type { PageDraft, SitePage } from '../pages'
import { useContentStore } from '../store'

/** Kayıtlı sayfanın (yoksa boş sayfanın) düzenleme formu. */
export function usePageForm(id?: string) {
  const { t } = useI18n()
  const router = useRouter()
  const store = useContentStore()

  const page = computed<SitePage | undefined>(() => (id ? store.findPage(id) : undefined))
  const status = computed<PublishStatus>(() => (page.value?.isPublished ? 'published' : 'draft'))
  const form = useArticleForm<PageDraft>(
    {
      title: page.value?.title ?? '',
      slug: page.value?.slug ?? '',
      html: page.value?.html ?? '',
      summary: page.value?.summary ?? '',
      parentId: page.value?.parentId ?? null,
      isInMenu: page.value?.isInMenu ?? true,
    },
    !!page.value,
  )
  useUnsavedGuard(form.isDirty)

  /** Menü iki katlıdır: altında sayfa olan bir sayfa başkasının altına giremez. */
  const canMove = computed(
    () => !page.value?.isHome && !store.pages.some(({ parentId }) => id && parentId === id),
  )
  const parents = computed(() =>
    store.pages.filter((item) => item.parentId === null && !item.isHome && item.id !== id),
  )

  /** Eksik alan varsa kaydetmez ve `false` döner. */
  function save(isPublished: boolean): boolean {
    if (!form.validate()) return false
    const isUpdate = status.value === 'published' && isPublished
    const saved = store.savePage({ ...form.article.value }, isPublished, id)
    form.article.value.slug = saved.slug
    form.markSaved()
    const result = isPublished ? 'published' : 'draft'
    toast.success(t(`content.pages.saved.${isUpdate ? 'updated' : result}`))
    if (!id) void router.replace({ name: 'content-page', params: { id: saved.id } })
    return true
  }

  return { ...form, page, status, canMove, parents, save }
}
