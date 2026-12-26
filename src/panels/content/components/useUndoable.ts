import { toast } from 'vue-sonner'
import { useContentStore } from '../store'

/** Değişikliği yapar, bildirimine "Geri al" düğmesi koyar. */
export function useUndoable() {
  const { t } = useI18n()
  const store = useContentStore()

  return function run(message: string, change: () => void) {
    const undo = store.snapshot()
    change()
    toast.success(message, { action: { label: t('common.undo'), onClick: undo } })
  }
}
