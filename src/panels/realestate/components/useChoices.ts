import { FEATURES, KINDS, PURPOSES } from '../listings'
import { useRealEstateStore } from '../store'

/** Formlarda ve süzgeçlerde ortak seçenek listeleri */
export function useChoices() {
  const { t } = useI18n()
  const store = useRealEstateStore()
  return {
    purposes: computed(() =>
      PURPOSES.map((value) => ({ value, label: t(`realestate.purpose.${value}`) })),
    ),
    kinds: computed(() => KINDS.map((value) => ({ value, label: t(`realestate.kind.${value}`) }))),
    features: computed(() =>
      FEATURES.map((value) => ({ value, label: t(`realestate.feature.${value}`) })),
    ),
    districts: computed(() => store.districts.map((value) => ({ value, label: value }))),
    agents: computed(() => store.agents.map(({ id, name }) => ({ value: id, label: name }))),
  }
}
