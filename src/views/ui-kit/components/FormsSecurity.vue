<script setup lang="ts">
import { Check, Circle, CircleCheck } from 'lucide-vue-next'

const MIN_LENGTH = 8
/** Örnekte beklenen kod; gerçek projede sunucu denetler. */
const DEMO_CODE = '123456'
const RULES = {
  length: (text: string) => text.length >= MIN_LENGTH,
  upper: (text: string) => /\p{Lu}/u.test(text),
  digit: (text: string) => /\d/.test(text),
}

const { t } = useI18n()
const id = useId()
const step = ref(0)
const password = ref('')
const code = ref('')
const isWrong = ref(false)

const steps = computed(() =>
  ['password', 'code'].map((key) => ({ key, label: t(`uiKit.forms.security.step.${key}`) })),
)
const rules = computed(() =>
  Object.entries(RULES).map(([key, test]) => ({ key, isMet: test(password.value) })),
)
const canContinue = computed(() => rules.value.every(({ isMet }) => isMet))
watch(code, () => (isWrong.value = false))

function check(value: string) {
  if (value === DEMO_CODE) step.value = 2
  else isWrong.value = true
}
function restart() {
  step.value = 0
  password.value = ''
  code.value = ''
}
</script>

<template>
  <PanelCard
    :title="$t('uiKit.forms.security.title')"
    :subtitle="$t('uiKit.forms.security.desc')"
    content-class="space-y-5"
  >
    <StepProgress :steps="steps" :current="step" />
    <form v-if="step === 0" class="space-y-4" @submit.prevent="canContinue && step++">
      <div class="space-y-1.5">
        <Label :for="`${id}-password`">{{ $t('uiKit.forms.security.newPassword') }}</Label>
        <PasswordInput
          :id="`${id}-password`"
          v-model="password"
          autocomplete="new-password"
          :aria-describedby="`${id}-rules`"
        />
      </div>
      <ul :id="`${id}-rules`" class="space-y-1.5 text-xs">
        <li
          v-for="rule in rules"
          :key="rule.key"
          class="flex items-center gap-2"
          :class="rule.isMet ? 'text-success' : 'text-muted-foreground'"
        >
          <component :is="rule.isMet ? Check : Circle" class="size-3.5" aria-hidden="true" />
          {{ $t(`uiKit.forms.security.rule.${rule.key}`, { count: MIN_LENGTH }) }}
        </li>
      </ul>
      <Button type="submit" :disabled="!canContinue">{{ $t('gallery.widgets.next') }}</Button>
    </form>
    <div v-else-if="step === 1" class="space-y-3">
      <p class="text-muted-foreground text-sm">
        {{ $t('uiKit.forms.security.codeHint', { code: DEMO_CODE }) }}
      </p>
      <CodeInput v-model="code" :invalid="isWrong" @complete="check" />
      <p v-if="isWrong" role="alert" class="text-destructive text-xs">
        {{ $t('gallery.demo.codeWrong') }}
      </p>
      <Button variant="outline" @click="step = 0">{{ $t('common.back') }}</Button>
    </div>
    <EmptyState v-else :icon="CircleCheck" :title="$t('uiKit.forms.security.done')">
      <Button variant="outline" size="sm" @click="restart">
        {{ $t('uiKit.forms.security.restart') }}
      </Button>
    </EmptyState>
  </PanelCard>
</template>
