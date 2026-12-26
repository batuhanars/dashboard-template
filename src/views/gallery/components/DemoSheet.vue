<script setup lang="ts">
const SIDES = ['right', 'left', 'bottom'] as const
</script>

<template>
  <div class="flex flex-wrap content-start gap-2">
    <Sheet v-for="side in SIDES" :key="side">
      <SheetTrigger as-child>
        <Button variant="outline">{{ $t(`gallery.demo.side.${side}`) }}</Button>
      </SheetTrigger>
      <SheetContent :side="side">
        <SheetHeader>
          <SheetTitle>{{ $t('gallery.feedback.sheetTitle') }}</SheetTitle>
          <SheetDescription>{{ $t('gallery.feedback.sheetDesc') }}</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  </div>
</template>
