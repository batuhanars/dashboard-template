<script setup lang="ts">
import { Copy, Ellipsis, FileText, Send, Trash2 } from 'lucide-vue-next'
import type { PostRow } from '../posts'
import { usePostActions } from './usePostActions'

defineProps<{ post: PostRow }>()
const { setState, remove, copy } = usePostActions()
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button
        variant="ghost"
        size="icon-sm"
        :aria-label="$t('content.posts.actionsFor', { title: post.title })"
      >
        <Ellipsis />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem
        v-if="post.status !== 'published'"
        @select="setState([post.id], 'published')"
      >
        <Send />{{ $t('content.posts.publishNow') }}
      </DropdownMenuItem>
      <DropdownMenuItem v-if="post.status !== 'draft'" @select="setState([post.id], 'draft')">
        <FileText />{{ $t('editor.publish.unpublish') }}
      </DropdownMenuItem>
      <DropdownMenuItem @select="copy(post)">
        <Copy />{{ $t('content.posts.copy') }}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" @select="remove([post.id])">
        <Trash2 />{{ $t('common.delete') }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
