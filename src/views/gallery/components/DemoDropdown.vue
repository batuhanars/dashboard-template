<script setup lang="ts">
import { ChevronDown, Copy, Pencil, Trash2 } from 'lucide-vue-next'

const COLUMNS = ['name', 'email', 'role'] as const
const visible = ref<string[]>(['name', 'email'])

function set(column: string, isOn: boolean | 'indeterminate') {
  const others = visible.value.filter((item) => item !== column)
  visible.value = isOn ? [...others, column] : others
}
</script>

<template>
  <div class="flex flex-wrap content-start gap-2">
    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button variant="outline">{{ $t('common.actions') }}<ChevronDown /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" class="w-48">
        <DropdownMenuItem><Pencil />{{ $t('gallery.demo.menu.edit') }}</DropdownMenuItem>
        <DropdownMenuItem><Copy />{{ $t('gallery.demo.menu.duplicate') }}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Trash2 />{{ $t('common.delete') }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button variant="outline">{{ $t('gallery.demo.columns') }}<ChevronDown /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" class="w-48">
        <DropdownMenuCheckboxItem
          v-for="column in COLUMNS"
          :key="column"
          :model-value="visible.includes(column)"
          @update:model-value="set(column, $event)"
          @select.prevent
        >
          {{ $t(`users.columns.${column}`) }}
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
</template>
