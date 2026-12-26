import { toTypedSchema } from '@vee-validate/zod'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import { parseDecimal } from '@/lib/decimal'
import { isPhone } from '@/lib/phone'
import {
  PAYERS,
  SERVICES,
  promiseOf,
  type Payer,
  type Service,
  type ShipmentDraft,
} from '../shipments'
import { useCargoStore } from '../store'

const MAX_WEIGHT = 100

const weightFrom = (text: string) => parseDecimal(text) ?? 0

export function useShipmentForm(onSave: (draft: ShipmentDraft) => void) {
  const { t } = useI18n()
  const store = useCargoStore()

  const schema = computed(() => {
    const required = z
      .string({
        required_error: t('validation.required'),
        invalid_type_error: t('validation.required'),
      })
      .trim()
      .min(1, t('validation.required'))
    const phone = required.refine(isPhone, t('cargo.form.invalidPhone'))
    return toTypedSchema(
      z.object({
        senderName: required,
        senderPhone: phone,
        fromId: required,
        recipientName: required,
        recipientPhone: phone,
        toId: required,
        address: required,
        weight: required.refine(
          (text) => {
            const weight = weightFrom(text)
            return weight > 0 && weight <= MAX_WEIGHT
          },
          t('cargo.form.invalidWeight', { max: MAX_WEIGHT }),
        ),
        service: z.enum(SERVICES),
        payer: z.enum(PAYERS),
      }),
    )
  })
  const { handleSubmit, errors } = useForm({
    validationSchema: schema,
    initialValues: {
      senderName: '',
      senderPhone: '',
      recipientName: '',
      recipientPhone: '',
      address: '',
      weight: '1',
      service: SERVICES[0],
      payer: PAYERS[0],
    },
  })
  const { value: fromId } = useField<string | null>('fromId')
  const { value: toId } = useField<string | null>('toId')
  const { value: address } = useField<string>('address')
  const { value: weight } = useField<string>('weight')
  const { value: service } = useField<Service>('service')
  const { value: payer } = useField<Payer>('payer')

  /** Şubeler ve ağırlık belli olunca ücret ve teslim günü yazılır. */
  const quote = computed(() => {
    const kg = weightFrom(weight.value)
    if (!fromId.value || !toId.value || !kg || kg > MAX_WEIGHT) return null
    return {
      price: store.quote({
        fromId: fromId.value,
        toId: toId.value,
        service: service.value,
        weight: kg,
      }),
      promisedAt: promiseOf(store.now, service.value),
    }
  })

  const submit = handleSubmit((values) =>
    onSave({
      sender: { name: values.senderName, phone: values.senderPhone },
      recipient: {
        name: values.recipientName,
        phone: values.recipientPhone,
        address: values.address,
      },
      fromId: values.fromId,
      toId: values.toId,
      service: values.service,
      payer: values.payer,
      weight: weightFrom(values.weight),
    }),
  )

  return { fromId, toId, address, service, payer, errors, quote, submit }
}
