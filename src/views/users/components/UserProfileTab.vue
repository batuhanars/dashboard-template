<script setup lang="ts">
import { useForm, useField } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { api } from '@/lib/api'
import { userRoleSchema, userStatusSchema } from '@/types/api'
import type { User, UserRole, UserStatus } from '@/types/api'
import { toast } from 'vue-sonner'

const props = defineProps<{ user: User }>()

const { t } = useI18n()
const queryClient = useQueryClient()

const updateSchema = computed(() =>
  toTypedSchema(
    z.object({
      name: z.string().min(2, t('validation.minLength', { n: 2 })),
      email: z.string().min(1, t('validation.required')).email(t('validation.email')),
      role: userRoleSchema,
      status: userStatusSchema,
    }),
  ),
)

function valuesOf({ name, email, role, status }: User) {
  return { name, email, role, status }
}
const { handleSubmit, setValues } = useForm({
  validationSchema: updateSchema,
  initialValues: valuesOf(props.user),
})

const { value: role } = useField<UserRole>('role')
const { value: status } = useField<UserStatus>('status')
const roles = computed(() =>
  userRoleSchema.options.map((value) => ({ value, label: t(`users.roles.${value}`) })),
)
const statuses = computed(() =>
  userStatusSchema.options.map((value) => ({ value, label: t(`users.statuses.${value}`) })),
)

watch(
  () => props.user,
  (user) => setValues(valuesOf(user)),
)

const updateMutation = useMutation({
  mutationFn: (patch: Partial<User>) => api.users.update(props.user.id, patch),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['users'] })
    toast.success(t('users.detail.profile.saved'))
  },
  onError: () => toast.error(t('common.error')),
})

const onSubmit = handleSubmit((values) => {
  updateMutation.mutate(values)
})
</script>

<template>
  <PanelCard :title="$t('users.detail.profile.title')">
    <form class="grid max-w-2xl gap-4 sm:grid-cols-2" @submit="onSubmit">
      <FormField name="name" :label="$t('users.detail.profile.name')" />
      <FormField name="email" type="email" :label="$t('users.detail.profile.email')" />
      <ChoiceSelect
        id="user-role"
        v-model="role"
        :label="$t('users.detail.profile.role')"
        :items="roles"
      />
      <ChoiceSelect
        id="user-status"
        v-model="status"
        :label="$t('users.detail.profile.status')"
        :items="statuses"
      />
      <div class="pt-1 sm:col-span-2">
        <Button type="submit" :disabled="updateMutation.isPending.value">
          {{ $t(updateMutation.isPending.value ? 'common.loading' : 'users.detail.profile.save') }}
        </Button>
      </div>
    </form>
  </PanelCard>
</template>
