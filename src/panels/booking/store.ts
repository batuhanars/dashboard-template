import { toDateKey } from '@/lib/calendar'
import type { Appointment, AppointmentDraft, AppointmentStatus, Client } from './appointments'
import { createAppointments, createClients } from './data/appointments'
import { summarizeClients, type ClientDraft } from './clients'
import { services, specialists } from './data/catalog'

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useBookingStore = defineStore('panel-booking', () => {
  const clients = shallowRef<Client[]>(createClients())
  const appointments = shallowRef<Appointment[]>(createAppointments(clients.value))
  /** Geçen ve kalan randevuları ayırır; dakikada bir ilerler. */
  const now = useNow({ interval: 60_000 })

  const today = computed(() => toDateKey(now.value))
  const clientSummaries = computed(() =>
    summarizeClients(clients.value, appointments.value, today.value),
  )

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

  function addClient(draft: ClientDraft): string {
    const id = crypto.randomUUID()
    clients.value = [...clients.value, { ...draft, id }]
    return id
  }

  /** Randevular danışanın bilgisini taşıdığı için onlar da güncellenir. */
  function updateClient(id: string, draft: ClientDraft): void {
    const client = { ...draft, id }
    clients.value = clients.value.map((item) => (item.id === id ? client : item))
    appointments.value = appointments.value.map((item) =>
      item.client.id === id ? { ...item, client } : item,
    )
  }

  const setStatus = (id: string, status: AppointmentStatus) => update(id, { status })

  return {
    appointments,
    clients,
    clientSummaries,
    services,
    specialists,
    now,
    add,
    edit,
    update,
    setStatus,
    addClient,
    updateClient,
  }
})
