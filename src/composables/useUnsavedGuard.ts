import type { Ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'

/** Kaydedilmemiş değişiklik varken sayfadan çıkılırsa sorar; sekme kapanırken tarayıcı sorar. */
export function useUnsavedGuard(isDirty: Ref<boolean>) {
  const { t } = useI18n()
  const { confirm } = useConfirm()

  onBeforeRouteLeave(() => {
    if (!isDirty.value) return true
    return confirm({
      title: t('common.unsaved.title'),
      description: t('common.unsaved.desc'),
      confirmLabel: t('common.unsaved.leave'),
      cancelLabel: t('common.unsaved.stay'),
      variant: 'destructive',
    })
  })
  useEventListener(window, 'beforeunload', (event) => {
    if (isDirty.value) event.preventDefault()
  })
}
