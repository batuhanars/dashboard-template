<script setup lang="ts">
const { t } = useI18n()
const id = useId()
const tags = ref([t('gallery.forms.tag.vip'), t('gallery.forms.tag.wholesale')])
</script>

<template>
  <div class="max-w-md space-y-1.5">
    <Label :for="id">{{ $t('gallery.forms.customerTags') }}</Label>
    <TagInput :id="id" v-model="tags" :placeholder="$t('gallery.forms.tagPlaceholder')" />
    <p class="text-muted-foreground text-xs">{{ $t('gallery.forms.tagHint') }}</p>
  </div>
</template>
