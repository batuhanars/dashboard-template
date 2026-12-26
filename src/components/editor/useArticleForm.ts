import { toSlug } from '@/lib/slug'

interface Article {
  title: string
  slug: string
  html: string
}

/**
 * Yazı ve sayfa formlarının ortak kısmı: adres, zorunlu alanlar ve kaydedilmemiş değişiklik.
 * `isSlugFixed`: kayıtlı içeriğin adresi başlık değişince kendiliğinden değişmez.
 */
export function useArticleForm<T extends Article>(initial: T, isSlugFixed = false) {
  const { t } = useI18n()
  const article = ref(initial) as Ref<T>
  const isSubmitted = ref(false)
  const isSlugEdited = ref(isSlugFixed)

  const snapshot = () => JSON.stringify(article.value)
  const saved = ref(snapshot())
  const isDirty = computed(() => snapshot() !== saved.value)
  const errors = computed(() => ({
    title: isSubmitted.value && !article.value.title.trim() ? t('validation.required') : '',
    html: isSubmitted.value && !article.value.html ? t('editor.emptyBody') : '',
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
  function validate(): boolean {
    isSubmitted.value = true
    tidySlug()
    return !errors.value.title && !errors.value.html
  }
  function markSaved() {
    saved.value = snapshot()
    isSubmitted.value = false
  }

  return { article, errors, isDirty, setSlug, tidySlug, validate, markSaved }
}
