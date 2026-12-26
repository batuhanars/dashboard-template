import type { PublishStatus } from '@/components/editor/publish-status'
import { readAsDataUrl } from '@/lib/image-file'
import { createMedia } from './data/media'
import { createPages } from './data/pages'
import { createAuthors, createPosts } from './data/posts'
import type { Media } from './media'
import { movePage, type PageDraft, type SitePage } from './pages'
import {
  READ_DAYS,
  viewsIn,
  type Post,
  type PostDraft,
  type PostRow,
  type PostState,
} from './posts'

const CLOCK_INTERVAL = 60_000
const FALLBACK_SLUG = 'icerik'

function sizeOf(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight })
    image.onerror = () => reject(new Error('Resim açılamadı'))
    image.src = src
  })
}

/** Aynı adres ikinci kez kullanılmaz: sonuna -2, -3 eklenir. */
function freeSlug(
  slug: string,
  items: readonly { id: string; slug: string }[],
  ownId?: string,
): string {
  const base = slug || FALLBACK_SLUG
  const taken = new Set(items.filter(({ id }) => id !== ownId).map((item) => item.slug))
  if (!taken.has(base)) return base
  let suffix = 2
  while (taken.has(`${base}-${suffix}`)) suffix++
  return `${base}-${suffix}`
}

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useContentStore = defineStore('panel-content', () => {
  const clock = useNow({ interval: CLOCK_INTERVAL })
  const startedAt = new Date().toISOString()

  const authors = createAuthors()
  /** Yeniden eskiye */
  const media = shallowRef<Media[]>(createMedia(startedAt))
  const posts = shallowRef<Post[]>(createPosts(authors, media.value, startedAt))
  /** Menüdeki sırayla */
  const pages = shallowRef<readonly SitePage[]>(createPages(startedAt))

  const stamp = () => new Date().toISOString()
  // Metin olarak karşılaştırılır: saat ilerledikçe yalnızca bir yazının sırası gelince yenilenir
  const scheduledKey = computed(() => {
    // Saat dakikada bir ilerler; az önce yayınlanan yazı gelecekte sanılmasın diye o anki saat alınır
    void clock.value
    const now = stamp()
    return posts.value
      .filter(({ state, publishAt }) => state === 'published' && publishAt && publishAt > now)
      .map(({ id }) => id)
      .join()
  })
  const scheduled = computed(() => new Set(scheduledKey.value.split(',')))
  const statusOf = ({ id, state }: Post): PublishStatus =>
    scheduled.value.has(id) ? 'scheduled' : state
  const postRows = computed<PostRow[]>(() =>
    posts.value.map((post) => ({
      ...post,
      status: statusOf(post),
      reads: viewsIn(post, 0, READ_DAYS),
    })),
  )

  const findPost = (id: string) => posts.value.find((post) => post.id === id)
  const findPage = (id: string) => pages.value.find((page) => page.id === id)
  const findMedia = (id: string | null) => media.value.find((item) => item.id === id)
  const authorName = (id: string) => authors.find((author) => author.id === id)?.name ?? ''

  /** Tarih verilmeden yayınlanan yazı hemen çıkar. */
  function savePost(
    draft: PostDraft,
    state: PostState,
    publishAt: string | null,
    id?: string,
  ): Post {
    const previous = id ? findPost(id) : undefined
    const at = stamp()
    const post: Post = {
      ...draft,
      id: previous?.id ?? crypto.randomUUID(),
      slug: freeSlug(draft.slug, posts.value, id),
      views: previous?.views ?? [],
      state,
      publishAt: publishAt ?? (state === 'published' ? at : null),
      updatedAt: at,
    }
    posts.value = previous
      ? posts.value.map((item) => (item.id === post.id ? post : item))
      : [post, ...posts.value]
    return post
  }

  function setPostState(ids: readonly string[], state: PostState): void {
    const at = stamp()
    posts.value = posts.value.map((post) => {
      if (!ids.includes(post.id)) return post
      // Zaten yayında olanın tarihi değişmez; zamanlanan "Yayınla" denince hemen çıkar
      const isLive = post.state === 'published' && post.publishAt !== null && post.publishAt <= at
      if (state === 'published' && isLive) return post
      return { ...post, state, publishAt: state === 'published' ? at : null, updatedAt: at }
    })
  }

  function copyPost(id: string, title: string, slug: string): void {
    const post = findPost(id)
    if (!post) return
    const { html, summary, category, tags, authorId, coverId } = post
    savePost({ title, slug, html, summary, category, tags, authorId, coverId }, 'draft', null)
  }
  function removePosts(ids: readonly string[]): void {
    posts.value = posts.value.filter(({ id }) => !ids.includes(id))
  }

  function savePage(draft: PageDraft, isPublished: boolean, id?: string): SitePage {
    const previous = id ? findPage(id) : undefined
    const page: SitePage = {
      ...draft,
      id: previous?.id ?? crypto.randomUUID(),
      slug: previous?.isHome ? '' : freeSlug(draft.slug, pages.value, id),
      isPublished,
      ...(previous?.isHome && { isHome: true }),
      updatedAt: stamp(),
    }
    pages.value = previous
      ? pages.value.map((item) => (item.id === page.id ? page : item))
      : [...pages.value, page]
    return page
  }
  function setInMenu(id: string, isInMenu: boolean): void {
    pages.value = pages.value.map((page) => (page.id === id ? { ...page, isInMenu } : page))
  }
  function shiftPage(id: string, step: -1 | 1): void {
    pages.value = movePage(pages.value, id, step)
  }
  /** Silinen sayfanın altındakiler ana kata çıkar. */
  function removePage(id: string): void {
    pages.value = pages.value
      .filter((page) => page.id !== id)
      .map((page) => (page.parentId === id ? { ...page, parentId: null } : page))
  }

  async function addMedia(file: File): Promise<Media> {
    const src = await readAsDataUrl(file)
    const item: Media = {
      id: crypto.randomUUID(),
      name: file.name,
      src,
      alt: '',
      ...(await sizeOf(src)),
      bytes: file.size,
      createdAt: stamp(),
    }
    media.value = [item, ...media.value]
    return item
  }
  function updateMedia(id: string, changes: Pick<Media, 'name' | 'alt'>): void {
    media.value = media.value.map((item) => (item.id === id ? { ...item, ...changes } : item))
  }
  function removeMedia(id: string): void {
    media.value = media.value.filter((item) => item.id !== id)
  }
  /** Resmi kapakta ya da metinde kullanan yazılar ve sayfalar */
  function usesOf({ id, src }: Media): { id: string; title: string; kind: 'post' | 'page' }[] {
    return [
      ...posts.value
        .filter(({ coverId, html }) => coverId === id || html.includes(src))
        .map((post) => ({ id: post.id, title: post.title, kind: 'post' as const })),
      ...pages.value
        .filter(({ html }) => html.includes(src))
        .map((page) => ({ id: page.id, title: page.title, kind: 'page' as const })),
    ]
  }

  /** Geri alma: o anki kayıtlar saklanır, dönen işlev onlara döner. */
  function snapshot(): () => void {
    const saved = [posts.value, pages.value, media.value] as const
    return () => {
      ;[posts.value, pages.value, media.value] = saved
    }
  }

  return {
    authors,
    posts,
    postRows,
    statusOf,
    pages,
    media,
    findPost,
    findPage,
    findMedia,
    authorName,
    savePost,
    setPostState,
    copyPost,
    removePosts,
    savePage,
    setInMenu,
    shiftPage,
    removePage,
    addMedia,
    updateMedia,
    removeMedia,
    usesOf,
    snapshot,
  }
})
