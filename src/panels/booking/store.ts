import type { Appointment, AppointmentDraft, AppointmentStatus, Client } from './appointments'
import { createAppointments, createClients } from './data/appointments'
import { services, specialists } from './data/catalog'

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useBookingStore = defineStore('panel-booking', () => {
  const clients = shallowRef<Client[]>(createClients())
  const appointments = shallowRef<Appointment[]>(createAppointments(clients.value))
  /** Geçen ve kalan randevuları ayırır; dakikada bir ilerler. */
  const now = useNow({ interval: 60_000 })

  function fromDraft({ clientId, ...draft }: AppointmentDraft) {
    const client = clients.value.find(({ id }) => id === clientId)
    const service = services.find(({ id }) => id === draft.serviceId)
    if (!client || !service) throw new Error('Randevunun danışanı veya hizmeti bulunamadı')
    return { ...draft, client, price: service.price }
  }

  function add(draft: AppointmentDraft): void {
    appointments.value = [...appointments.value, { ...fromDraft(draft), id: crypto.randomUUID() }]
  }

  function update(id: string, changes: Partial<Appointment>): void {
    appointments.value = appointments.value.map((item) =>
      item.id === id ? { ...item, ...changes } : item,
    )
  }

  function edit(id: string, draft: AppointmentDraft): void {
    const previous = appointments.value.find((item) => item.id === id)
    const next = fromDraft(draft)
    // Hizmet değişmediyse randevunun kendi ücreti korunur
    update(id, previous?.serviceId === next.serviceId ? { ...next, price: previous.price } : next)
  }

  const setStatus = (id: string, status: AppointmentStatus) => update(id, { status })

  return { appointments, clients, services, specialists, now, add, edit, update, setStatus }
})
