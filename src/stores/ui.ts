import { i18n } from '@/lib/i18n'
import { DEFAULT_LAYOUT, isLayoutVariant } from '@/lib/layout-variants'
import type { LayoutVariant } from '@/lib/layout-variants'

export type Theme = 'light' | 'dark'
export type Locale = 'tr' | 'en'

export const useUiStore = defineStore('ui', () => {
  const theme = useStorage<Theme>('dashboard-theme', 'light')
  const locale = useStorage<Locale>('dashboard-locale', 'tr')
  const sidebarCollapsed = useStorage<boolean>('dashboard-sidebar-collapsed', false)

  // writeDefaults kapalı: seçim yapmamış kullanıcı, varsayılan değişince yenisini görür
  const storedLayout = useStorage<string>('dashboard-layout', DEFAULT_LAYOUT, undefined, {
    writeDefaults: false,
  })
  const layout = computed<LayoutVariant>({
    get: () => (isLayoutVariant(storedLayout.value) ? storedLayout.value : DEFAULT_LAYOUT),
    set: (value) => (storedLayout.value = value),
  })

  const isDark = computed(() => theme.value === 'dark')

  watch(
    theme,
    (val) => {
      document.documentElement.classList.toggle('dark', val === 'dark')
    },
    // sync: grafik renkleri CSS değişkenlerinden okunur, sınıf önce güncellenmeli
    { immediate: true, flush: 'sync' },
  )

  // `floating:` sınıfları ve çerçeve renkleri bu işarete bakar (style.css)
  watch(
    layout,
    (val) => {
      document.documentElement.dataset.layout = val
    },
    { immediate: true },
  )

  // Tarayıcı çevirisi ve ekran okuyucular sayfanın dilini buradan öğrenir
  watch(
    locale,
    (val) => {
      document.documentElement.lang = val
    },
    { immediate: true },
  )

  function setTheme(value: Theme): void {
    theme.value = value
  }

  function setLocale(value: Locale): void {
    locale.value = value
    i18n.global.locale.value = value
  }

  function toggleSidebar(): void {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function setSidebarCollapsed(value: boolean): void {
    sidebarCollapsed.value = value
  }

  return {
    theme,
    locale,
    layout,
    sidebarCollapsed,
    isDark,
    setTheme,
    setLocale,
    toggleSidebar,
    setSidebarCollapsed,
  }
})
