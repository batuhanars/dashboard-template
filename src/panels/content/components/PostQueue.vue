<script setup lang="ts">
import type { Component } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import type { PublishStatus } from '@/components/editor/publish-status'
import type { PostRow } from '../posts'

/** Sırada bekleyen yazılar; satırın başı ve sonu slot'tan gelir. */
defineProps<{
  title: string
  subtitle: string
  posts: readonly PostRow[]
  status: PublishStatus
  emptyIcon: Component
  emptyText: string
}>()
</script>

<template>
  <PanelCard :title="title" :subtitle="subtitle" flush>
    <template #actions>
      <Button as-child variant="ghost" size="sm" class="-mr-2">
        <RouterLink :to="{ name: 'content-posts', query: { status } }">
          {{ $t('content.overview.seeAll') }}<ArrowRight />
        </RouterLink>
      </Button>
    </template>
    <ul v-if="posts.length" class="divide-border/60 divide-y border-t">
      <li v-for="post in posts" :key="post.id" class="flex items-center gap-3 px-5 py-3 text-sm">
        <slot name="lead" :post="post" />
        <div class="min-w-0 flex-1">
          <RouterLink
            :to="{ name: 'content-post', params: { id: post.id } }"
            class="hover:text-primary line-clamp-2 font-medium"
          >
            {{ post.title }}
          </RouterLink>
          <p class="text-muted-foreground text-xs">
            <slot name="note" :post="post">{{ $t(`content.category.${post.category}`) }}</slot>
          </p>
        </div>
        <slot name="action" :post="post" />
      </li>
    </ul>
    <EmptyState v-else :icon="emptyIcon" :title="emptyText" />
  </PanelCard>
</template>
