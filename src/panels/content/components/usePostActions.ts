import { toSlug } from '@/lib/slug'
import type { Post, PostState } from '../posts'
import { useContentStore } from '../store'
import { useUndoable } from './useUndoable'

/** Yazılara listeden ve özetten uygulanan işler; hepsi geri alınabilir. */
export function usePostActions() {
  const { t } = useI18n()
  const store = useContentStore()
  const run = useUndoable()

  return {
    setState: (ids: readonly string[], state: PostState) =>
      run(t(`content.posts.done.${state}`, ids.length), () => store.setPostState(ids, state)),
    remove: (ids: readonly string[]) =>
      run(t('content.posts.done.removed', ids.length), () => store.removePosts(ids)),
    copy({ id, title }: Post) {
      const copyTitle = t('content.posts.copyOf', { title })
      run(t('content.posts.done.copied'), () => store.copyPost(id, copyTitle, toSlug(copyTitle)))
    },
  }
}
