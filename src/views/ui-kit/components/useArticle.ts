import { toast } from 'vue-sonner'
import { toSlug } from '@/lib/slug'
import { sampleArticles } from './editor-sample'

export const ARTICLE_CATEGORIES = ['guide', 'news', 'campaign', 'story'] as const
export const SUMMARY_MAX = 160
export type ArticleStatus = 'draft' | 'scheduled' | 'published'

/** Yazının bütün alanları tek nesnede; kaydedilen hâliyle karşılaştırılıp değişiklik anlaşılır. */
export function useArticle() {
  const { t, locale } = useI18n()

  function sample() {
    const { title, summary, tags, html } = sampleArticles[locale.value === 'en' ? 'en' : 'tr']
    return {
      title,
      html,
      summary,
      tags,
      slug: toSlug(title),
      category: 'guide' as (typeof ARTICLE_CATEGORIES)[number],
      publishOn: null as string | null,
    }
  }

  const article = ref(sample())
  const cover = ref<File | null>(null)
  const status = ref<ArticleStatus>('draft')
  const isSubmitted = ref(false)
  /** Adres elle değiştirilene kadar başlığı izler. */
  const isSlugEdited = ref(false)

  const snapshot = () => JSON.stringify(article.value)
  const saved = ref({ text: snapshot(), cover: cover.value })
  const isDirty = computed(
    () => snapshot() !== saved.value.text || cover.value !== saved.value.cover,
  )
  const errors = computed(() => ({
    title: isSubmitted.value && !article.value.title.trim() ? t('validation.required') : '',
    html: isSubmitted.value && !article.value.html ? t('uiKit.editor.emptyBody') : '',
  }))

  watch(
    () => article.value.title,
    (title) => {
      if (!isSlugEdited.value) article.value.slug = toSlug(title)
    },
  )

  function setSlug(text: string) {
    isSlugEdited.value = text.trim() !== ''
    article.value.slug = text
  }
  /** Yazılan adres alandan çıkınca düzeltilir; boş bırakılırsa başlıktan üretilir. */
  function tidySlug() {
    article.value.slug = toSlug(article.value.slug) || toSlug(article.value.title)
  }

  function save(next: ArticleStatus) {
    isSubmitted.value = true
    if (errors.value.title || errors.value.html) return false
    status.value = next
    saved.value = { text: snapshot(), cover: cover.value }
    isSubmitted.value = false
    toast.success(t(`uiKit.editor.saved.${next}`))
    return true
  }
  const publish = () => save(article.value.publishOn ? 'scheduled' : 'published')

  return { article, cover, status, errors, isDirty, setSlug, tidySlug, save, publish }
}
