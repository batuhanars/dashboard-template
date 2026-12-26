import { toast } from 'vue-sonner'
import type { PublishStatus } from '@/components/editor/publish-status'
import { useArticleForm } from '@/components/editor/useArticleForm'
import { toSlug } from '@/lib/slug'
import { sampleArticles } from './editor-sample'

export const ARTICLE_CATEGORIES = ['guide', 'news', 'campaign', 'story'] as const

export function useArticle() {
  const { t, locale } = useI18n()
  const { title, summary, tags, html } = sampleArticles[locale.value === 'en' ? 'en' : 'tr']
  const form = useArticleForm({
    title,
    html,
    summary,
    tags,
    slug: toSlug(title),
    category: 'guide' as (typeof ARTICLE_CATEGORIES)[number],
    publishOn: null as string | null,
  })

  const cover = shallowRef<File | null>(null)
  const savedCover = shallowRef<File | null>(null)
  const status = ref<PublishStatus>('draft')
  const isDirty = computed(() => form.isDirty.value || cover.value !== savedCover.value)

  function save(next: 'draft' | 'scheduled' | 'published') {
    if (!form.validate()) return false
    status.value = next
    form.markSaved()
    savedCover.value = cover.value
    toast.success(t(`editor.saved.${next}`))
    return true
  }
  const publish = () =>
    save(form.article.value.publishOn && status.value !== 'published' ? 'scheduled' : 'published')

  return { ...form, cover, status, isDirty, save, publish }
}
