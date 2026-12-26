<script setup lang="ts">
const MAX_PHONES = 4
const KINDS = ['mobile', 'home', 'work'] as const
interface Phone {
  id: string
  kind: (typeof KINDS)[number]
  number: string
}

let nextId = 2
const phones = ref<Phone[]>([{ id: 'phone-1', kind: 'mobile', number: '0532 000 00 00' }])
const createPhone = (): Phone => ({ id: `phone-${nextId++}`, kind: 'mobile', number: '' })
</script>

<template>
  <RepeatableRows
    v-slot="{ item, index, update }"
    v-model="phones"
    class="max-w-lg"
    :create="createPhone"
    :add-label="$t('gallery.demo.addPhone')"
    :max="MAX_PHONES"
  >
    <div class="flex gap-2">
      <Input
        type="tel"
        :model-value="item.number"
        placeholder="05__ ___ __ __"
        :aria-label="`${$t('gallery.demo.phone')} ${index + 1}`"
        @update:model-value="update({ number: String($event) })"
      />
      <Select
        :model-value="item.kind"
        @update:model-value="update({ kind: $event as Phone['kind'] })"
      >
        <SelectTrigger class="w-28 shrink-0" :aria-label="$t('gallery.demo.phoneKind.label')">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="kind in KINDS" :key="kind" :value="kind">
            {{ $t(`gallery.demo.phoneKind.${kind}`) }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  </RepeatableRows>
</template>
