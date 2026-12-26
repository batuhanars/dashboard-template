<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const HOME = 'home'

const crumbs = computed(() => {
  const names = route.matched.filter((r) => r.meta.titleKey).map((r) => String(r.name))
  const trail = [HOME, ...names.slice(0, -1), route.meta.parent, ...names.slice(-1)].filter(
    (name): name is string => !!name,
  )
  const records = new Map(router.getRoutes().map((r) => [String(r.name), r]))

  return [...new Set(trail)].map((name) => ({
    name,
    label: t(records.get(name)?.meta.titleKey ?? ''),
  }))
})
</script>

<template>
  <Breadcrumb>
    <BreadcrumbList>
      <template v-for="(crumb, i) in crumbs" :key="crumb.name">
        <BreadcrumbItem>
          <BreadcrumbLink v-if="i < crumbs.length - 1" as-child>
            <RouterLink :to="{ name: crumb.name }">{{ crumb.label }}</RouterLink>
          </BreadcrumbLink>
          <BreadcrumbPage v-else>{{ crumb.label }}</BreadcrumbPage>
        </BreadcrumbItem>
        <BreadcrumbSeparator v-if="i < crumbs.length - 1" />
      </template>
    </BreadcrumbList>
  </Breadcrumb>
</template>
