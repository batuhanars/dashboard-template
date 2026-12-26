<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { toast } from 'vue-sonner'
import type { User } from '@/types/api'

const props = defineProps<{ user: User }>()

const { t } = useI18n()

const profileSchema = computed(() =>
  toTypedSchema(
    z.object({
      name: z.string().min(2, t('validation.minLength', { n: 2 })),
      email: z.string().min(1, t('validation.required')).email(t('validation.email')),
    }),
  ),
)

const { handleSubmit, isSubmitting } = useForm({
  validationSchema: profileSchema,
  initialValues: { name: props.user.name, email: props.user.email },
})

const queryClient = useQueryClient()
const { updateProfile } = useAuthStore()
const onProfileSave = handleSubmit(async (values) => {
  try {
    await updateProfile(values)
    // Kullanıcı listesindeki kendi satırı da yenilensin
    queryClient.invalidateQueries({ queryKey: ['users'] })
    toast.success(t('settings.profile.saved'))
  } catch {
    toast.error(t('common.error'))
  }
})
</script>

<template>
  <PanelCard :title="$t('settings.profile.title')" :subtitle="$t('settings.profile.subtitle')">
    <form class="grid max-w-2xl gap-4 sm:grid-cols-2" @submit="onProfileSave">
      <div class="flex items-center gap-3 sm:col-span-2">
        <PersonAvatar :name="user.name" />
        <div class="min-w-0">
          <p class="truncate text-sm font-medium">{{ user.name }}</p>
          <p class="text-muted-foreground text-xs">{{ $t(`users.roles.${user.role}`) }}</p>
        </div>
      </div>
      <FormField name="name" :label="$t('settings.profile.name')" />
      <FormField name="email" type="email" :label="$t('settings.profile.email')" />
      <div class="pt-1 sm:col-span-2">
        <Button type="submit" :disabled="isSubmitting">
          {{ $t(isSubmitting ? 'common.loading' : 'settings.profile.save') }}
        </Button>
      </div>
    </form>
  </PanelCard>
</template>
