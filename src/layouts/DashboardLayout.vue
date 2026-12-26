<script setup lang="ts">
const mobileOpen = ref(false)
const { layout } = storeToRefs(useUiStore())
const route = useRoute()
const main = useTemplateRef<HTMLElement>('main')

watch(
  () => route.fullPath,
  () => (mobileOpen.value = false),
)

// Kaydırılan alan pencere değil <main>: yeni sayfa öncekinin kaldığı yerden değil baştan açılır
watch(
  () => route.path,
  () => main.value?.scrollTo({ top: 0 }),
  { flush: 'post' },
)
</script>

<template>
  <div
    class="bg-background floating:bg-shell flex h-screen overflow-hidden print:block print:h-auto print:overflow-visible print:bg-transparent"
  >
    <AppSidebar class="hidden flex-shrink-0 lg:flex print:hidden" />

    <div class="flex min-w-0 flex-1 flex-col overflow-hidden print:block print:overflow-visible">
      <AppHeader @open-mobile-menu="mobileOpen = true" />
      <main
        ref="main"
        class="floating:bg-background floating:mb-2 floating:rounded-l-2xl floating:border floating:border-r-0 relative flex-1 overflow-y-auto p-4 sm:p-6 print:overflow-visible print:p-0"
      >
        <RouterView />
      </main>
    </div>
  </div>

  <Sheet v-model:open="mobileOpen">
    <SheetContent
      side="left"
      :class="['w-60 p-0', layout === 'dark' && 'dark text-foreground']"
      :aria-describedby="undefined"
    >
      <SheetTitle class="sr-only">{{ $t('layout.sidebar') }}</SheetTitle>
      <AppSidebar mobile />
    </SheetContent>
  </Sheet>
</template>
