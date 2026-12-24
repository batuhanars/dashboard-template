<template>
  <div class="space-y-5">
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Skeleton v-for="i in 4" :key="i" class="h-40 rounded-xl" />
    </div>
    <div class="grid gap-5 xl:grid-cols-3">
      <div class="space-y-5 xl:col-span-2">
        <Skeleton class="h-90 rounded-xl" />
        <div class="grid gap-5 md:grid-cols-2">
          <Skeleton class="h-72 rounded-xl" />
          <Skeleton class="h-72 rounded-xl" />
        </div>
      </div>
      <Skeleton class="h-full min-h-72 rounded-xl" />
    </div>
  </div>
</template>
