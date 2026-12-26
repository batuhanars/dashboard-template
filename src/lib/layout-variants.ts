export const LAYOUT_VARIANTS = ['classic', 'dark', 'floating'] as const
export type LayoutVariant = (typeof LAYOUT_VARIANTS)[number]

/** Kullanıcı seçim yapana kadar görünen çerçeve. Projede varsayılanı değiştirmek için burası yeter. */
export const DEFAULT_LAYOUT: LayoutVariant = 'classic'

export const isLayoutVariant = (value: unknown): value is LayoutVariant =>
  LAYOUT_VARIANTS.some((variant) => variant === value)
