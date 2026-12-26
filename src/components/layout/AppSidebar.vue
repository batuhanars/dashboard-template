<script setup lang="ts">
import { ChevronDown } from 'lucide-vue-next'
import { navGroups } from '@/lib/nav'
import type { NavItem } from '@/lib/nav'

/** Mobil panelde menü, masaüstündeki daraltma tercihinden bağımsız hep geniş açılır. */
const props = defineProps<{ mobile?: boolean }>()

const route = useRoute()
const ui = useUiStore()
const sidebarCollapsed = computed(() => !props.mobile && ui.sidebarCollapsed)
const { t } = useI18n()

const appName = import.meta.env.VITE_APP_NAME || 'Dashboard'

/** Aynı anda tek alt menü açık kalır; menü aşağı doğru uzamaz. */
const expandedItem = ref<string | null>(null)

function toggleExpand(name: string) {
  expandedItem.value = isExpanded(name) ? null : name
}

// Dar menüde alt linkler görünmediği için önce menü genişletilir
function openFromCollapsed(name: string) {
  ui.setSidebarCollapsed(false)
  expandedItem.value = name
}

function isExpanded(name: string): boolean {
  return expandedItem.value === name
}

function isActive(name: string): boolean {
  // Detay sayfası menüde yer almaz, bağlı olduğu liste seçili görünür
  return route.name === name || route.meta.parent === name
}

function isGroupActive(item: NavItem): boolean {
  if (item.name && isActive(item.name)) return true
  return item.children?.some((c) => isActive(c.name)) ?? false
}

watch(
  () => route.name,
  () => {
    const active = navGroups.flatMap((g) => g.items).find((i) => i.children && isGroupActive(i))
    if (active) expandedItem.value = active.name
  },
  { immediate: true },
)
</script>

<template>
  <div
    :class="[
      'on-shell border-sidebar-border bg-sidebar floating:border-transparent floating:bg-transparent flex flex-col border-r transition-all duration-300',
      ui.layout === 'dark' && 'dark sidebar-dark',
      sidebarCollapsed ? 'w-16' : 'w-60',
    ]"
  >
    <!-- Logo -->
    <div
      class="border-sidebar-border floating:border-transparent flex h-16 shrink-0 items-center border-b px-3"
      :class="sidebarCollapsed ? 'justify-center' : 'gap-2.5'"
    >
      <div
        class="from-primary to-primary/70 flex size-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-sm"
      >
        <span class="text-primary-foreground text-sm font-bold">{{ appName.charAt(0) }}</span>
      </div>
      <span
        v-if="!sidebarCollapsed"
        class="text-sidebar-foreground flex-1 truncate text-sm font-bold tracking-tight"
      >
        {{ appName }}
      </span>
    </div>

    <!-- Nav -->
    <!-- Çubuk (4 px) iki yanındaki 3 px boşlukla sol kenar kadar yer tutar, menü ortada kalır -->
    <nav class="scrollbar-slim mr-[3px] flex-1 overflow-y-auto py-2 pr-[3px] pl-2.5">
      <div v-for="(group, gi) in navGroups" :key="gi" :class="gi > 0 ? 'mt-4' : ''">
        <!-- Group header (expanded sidebar only) -->
        <p
          v-if="group.labelKey && !sidebarCollapsed"
          class="text-muted-foreground mb-1 px-3 text-xs font-semibold tracking-widest uppercase"
        >
          {{ t(group.labelKey) }}
        </p>
        <!-- Group divider (collapsed sidebar) -->
        <div
          v-else-if="group.labelKey && sidebarCollapsed && gi > 0"
          class="border-sidebar-border mx-2 mb-2 border-t"
        />

        <div class="space-y-0.5">
          <template v-for="item in group.items" :key="item.name">
            <!-- ── Item WITH children (accordion) ── -->
            <template v-if="item.children?.length">
              <!-- Collapsed: show icon only with tooltip -->
              <template v-if="sidebarCollapsed">
                <button
                  :aria-label="t(item.labelKey)"
                  :data-tip="t(item.labelKey)"
                  data-tip-side="right"
                  :class="[
                    'flex w-full items-center justify-center rounded-lg p-2 transition-all duration-150',
                    isGroupActive(item)
                      ? 'bg-sidebar-active text-primary'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  ]"
                  @click="openFromCollapsed(item.name)"
                >
                  <component :is="item.icon" class="size-5 shrink-0" />
                </button>
              </template>

              <!-- Expanded: parent button + children -->
              <div v-else>
                <button
                  :class="[
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150',
                    isGroupActive(item)
                      ? 'bg-sidebar-active text-primary font-semibold'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  ]"
                  :aria-expanded="isExpanded(item.name)"
                  @click="toggleExpand(item.name)"
                >
                  <component :is="item.icon" class="size-4.5 shrink-0" />
                  <span class="flex-1 truncate text-left">{{ t(item.labelKey) }}</span>
                  <ChevronDown
                    class="size-3.5 shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none"
                    :class="isExpanded(item.name) ? 'rotate-180' : ''"
                  />
                </button>

                <!-- Sub-items -->
                <Collapse :open="isExpanded(item.name)">
                  <div class="border-sidebar-border mt-0.5 ml-4 space-y-0.5 border-l pl-3">
                    <RouterLink
                      v-for="child in item.children"
                      :key="child.name"
                      :to="child.path"
                      :class="[
                        'flex items-center rounded-lg px-3 py-1.5 text-sm transition-all duration-150',
                        isActive(child.name)
                          ? 'text-primary font-semibold'
                          : 'text-sidebar-foreground hover:text-sidebar-accent-foreground hover:bg-sidebar-accent',
                      ]"
                    >
                      {{ t(child.labelKey) }}
                    </RouterLink>
                  </div>
                </Collapse>
              </div>
            </template>

            <!-- ── Item WITHOUT children (plain link) ── -->
            <template v-else>
              <!-- Collapsed: icon + tooltip -->
              <template v-if="sidebarCollapsed">
                <RouterLink
                  :aria-label="t(item.labelKey)"
                  :data-tip="t(item.labelKey)"
                  data-tip-side="right"
                  :to="item.path!"
                  :class="[
                    'flex items-center justify-center rounded-lg p-2 transition-all duration-150',
                    isActive(item.name)
                      ? 'bg-sidebar-active text-primary'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  ]"
                >
                  <component :is="item.icon" class="size-5 shrink-0" />
                </RouterLink>
              </template>

              <!-- Expanded -->
              <RouterLink
                v-else
                :to="item.path!"
                :class="[
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150',
                  isActive(item.name)
                    ? 'bg-sidebar-active text-primary font-semibold'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                ]"
              >
                <component :is="item.icon" class="size-4.5 shrink-0" />
                <span class="truncate">{{ t(item.labelKey) }}</span>
              </RouterLink>
            </template>
          </template>
        </div>
      </div>
    </nav>
  </div>
</template>
