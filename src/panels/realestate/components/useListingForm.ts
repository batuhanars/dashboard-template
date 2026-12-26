import { toTypedSchema } from '@vee-validate/zod'
import { useField, useForm } from 'vee-validate'
import { z } from 'zod'
import { decimalText, parseDecimal } from '@/lib/decimal'
import { isPhone } from '@/lib/phone'
import {
  KINDS,
  PURPOSES,
  isHome,
  type Feature,
  type Kind,
  type Listing,
  type ListingDraft,
  type Purpose,
} from '../listings'
import { useRealEstateStore } from '../store'

const MAX_ROOMS = 12
const MAX_AGE = 150

export function useListingForm(initial: Listing | null, onSave: (draft: ListingDraft) => void) {
  const { t } = useI18n()
  const store = useRealEstateStore()

  const schema = computed(() => {
    const required = z.string().trim().min(1, t('validation.required'))
    const positive = required.refine(
      (text) => (parseDecimal(text) ?? 0) > 0,
      t('realestate.form.invalidAmount'),
    )
    const whole = (max: number) =>
      required.refine(
        (text) => /^\d+$/.test(text) && Number(text) <= max,
        t('realestate.form.invalidWhole', { max }),
      )
    return toTypedSchema(
      z.object({
        title: required,
        purpose: z.enum(PURPOSES),
        kind: z.enum(KINDS),
        district: required,
        neighborhood: required,
        price: positive,
        area: positive,
        // Arsa ve iş yerinde alanlar gizlidir; içlerindeki değer geçerli kalır
        rooms: whole(MAX_ROOMS),
        buildingAge: whole(MAX_AGE),
        description: z.string().trim(),
        ownerName: required,
        ownerPhone: required.refine(isPhone, t('realestate.form.invalidPhone')),
        agentId: required,
      }),
    )
  })
  const { handleSubmit, errors } = useForm({
    validationSchema: schema,
    initialValues: {
      title: initial?.title ?? '',
      purpose: initial?.purpose ?? PURPOSES[0],
      kind: initial?.kind ?? KINDS[0],
      district: initial?.district ?? store.districts[0],
      neighborhood: initial?.neighborhood ?? '',
      price: initial ? decimalText(initial.price) : '',
      area: initial ? decimalText(initial.area) : '',
      rooms: String(initial?.rooms || 2),
      buildingAge: String(initial?.buildingAge ?? 0),
      description: initial?.description ?? '',
      ownerName: initial?.owner.name ?? '',
      ownerPhone: initial?.owner.phone ?? '',
      agentId: initial?.agentId ?? store.agents[0]?.id,
    },
  })
  const { value: purpose } = useField<Purpose>('purpose')
  const { value: kind } = useField<Kind>('kind')
  const { value: district } = useField<string>('district')
  const { value: agentId } = useField<string>('agentId')
  const { value: description } = useField<string>('description')
  const features = ref<Feature[]>([...(initial?.features ?? [])])

  function toggleFeature(feature: Feature) {
    features.value = features.value.includes(feature)
      ? features.value.filter((item) => item !== feature)
      : [...features.value, feature]
  }

  const submit = handleSubmit(({ ownerName, ownerPhone, rooms, buildingAge, ...values }) =>
    onSave({
      ...values,
      price: parseDecimal(values.price) ?? 0,
      area: parseDecimal(values.area) ?? 0,
      rooms: isHome(values.kind) ? Number(rooms) : 0,
      buildingAge: values.kind === 'land' ? 0 : Number(buildingAge),
      features: features.value,
      owner: { name: ownerName, phone: ownerPhone },
    }),
  )

  return { purpose, kind, district, agentId, description, features, errors, toggleFeature, submit }
}
