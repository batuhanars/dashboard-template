export const CONTACT_KINDS = ['customer', 'supplier'] as const
export type ContactKind = (typeof CONTACT_KINDS)[number]

/** Cari: fatura kesilen müşteri ya da gideri olan tedarikçi. */
export interface Contact {
  id: string
  kind: ContactKind
  name: string
  person: string
  email: string
  phone: string
}

export type ContactDraft = Omit<Contact, 'id'>
