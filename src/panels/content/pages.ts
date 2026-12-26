export interface SitePage {
  id: string
  title: string
  slug: string
  html: string
  summary: string
  /** Menüde altında açıldığı sayfa; yalnızca iki kat vardır. */
  parentId: string | null
  isInMenu: boolean
  isPublished: boolean
  /** Ana sayfa silinemez, adresi ve yeri değişmez. */
  isHome?: boolean
  updatedAt: string
}
export type PageDraft = Pick<
  SitePage,
  'title' | 'slug' | 'html' | 'summary' | 'parentId' | 'isInMenu'
>

export interface PageNode {
  page: SitePage
  children: SitePage[]
}

/** Sayfalar, dizideki sırayla iki katlı ağaca dönüşür. */
export const pageTree = (pages: readonly SitePage[]): PageNode[] =>
  pages
    .filter(({ parentId }) => parentId === null)
    .map((page) => ({ page, children: pages.filter(({ parentId }) => parentId === page.id) }))

/** Ziyaretçinin menüde gördükleri: yayında ve menüde olanlar. */
export const menuOf = (pages: readonly SitePage[]): PageNode[] =>
  pageTree(pages.filter(({ isInMenu, isPublished }) => isInMenu && isPublished))

/** Sayfayı kardeşleri arasında bir yukarı ya da aşağı alır; yeri yoksa diziyi aynen döner. */
export function movePage(
  pages: readonly SitePage[],
  id: string,
  step: -1 | 1,
): readonly SitePage[] {
  const page = pages.find((item) => item.id === id)
  if (!page) return pages
  const siblings = pages.filter(({ parentId }) => parentId === page.parentId)
  const other = siblings[siblings.indexOf(page) + step]
  // Ana sayfa hep başta kalır
  if (!other || other.isHome || page.isHome) return pages
  return pages.map((item) => {
    if (item.id === page.id) return other
    return item.id === other.id ? page : item
  })
}
