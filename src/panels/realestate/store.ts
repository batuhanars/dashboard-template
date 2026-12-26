import { createAgents, createListings, districtNames } from './data/listings'
import { createRequests, createViewings } from './data/requests'
import type { Agent, Listing, ListingDraft } from './listings'
import type { ClientRequest, RequestDraft } from './requests'
import type { Outcome, Viewing, ViewingDraft } from './viewings'

const CLOCK_INTERVAL = 60_000

/** Panelin ortak verisi: bütün sayfalar aynı kayıtları görür. Sayfa yenilenince başa döner. */
export const useRealEstateStore = defineStore('panel-realestate', () => {
  const agents = shallowRef<Agent[]>(createAgents())
  /** Yeniden eskiye */
  const listings = shallowRef<Listing[]>(createListings(agents.value))
  const requests = shallowRef<ClientRequest[]>(createRequests(listings.value))
  /** Saat sırasıyla */
  const viewings = shallowRef<Viewing[]>(createViewings(requests.value, listings.value))
  const clock = useNow({ interval: CLOCK_INTERVAL })
  const now = computed(() => clock.value.toISOString())

  const findListing = (id: string) => listings.value.find((listing) => listing.id === id)
  const findRequest = (id: string) => requests.value.find((request) => request.id === id)
  const agentName = (id: string) => agents.value.find((agent) => agent.id === id)?.name ?? ''

  function changeListing(id: string, change: (listing: Listing) => Partial<Listing>): void {
    listings.value = listings.value.map((listing) =>
      listing.id === id ? { ...listing, ...change(listing) } : listing,
    )
  }

  function addListing(draft: ListingDraft): Listing {
    const at = new Date().toISOString()
    const listing: Listing = {
      ...draft,
      id: crypto.randomUUID(),
      no: Math.max(...listings.value.map(({ no }) => no)) + 1,
      status: 'active',
      listedAt: at,
      prices: [{ price: draft.price, at }],
      closedAt: null,
      closedPrice: null,
    }
    listings.value = [listing, ...listings.value]
    return listing
  }

  /** Fiyat değiştiyse geçmişe eklenir. */
  function updateListing(id: string, draft: ListingDraft): void {
    changeListing(id, ({ price, prices }) => ({
      ...draft,
      prices:
        price === draft.price
          ? prices
          : [...prices, { price: draft.price, at: new Date().toISOString() }],
    }))
  }

  const setReserved = (id: string, isReserved: boolean) =>
    changeListing(id, () => ({ status: isReserved ? 'reserved' : 'active' }))

  /** Satışı ya da kiralamayı kapatır; ilanın bekleyen gösterimleri iptal olur. */
  function closeListing(id: string, closedPrice: number): void {
    const closedAt = new Date().toISOString()
    changeListing(id, () => ({ status: 'closed', closedAt, closedPrice }))
    viewings.value = viewings.value.map((viewing) =>
      viewing.listingId === id && viewing.outcome === null && viewing.at > closedAt
        ? { ...viewing, outcome: 'cancelled' }
        : viewing,
    )
  }

  function addRequest(draft: RequestDraft): ClientRequest {
    const request: ClientRequest = {
      ...draft,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      isOpen: true,
    }
    requests.value = [request, ...requests.value]
    return request
  }

  function updateRequest(id: string, changes: Partial<ClientRequest>): void {
    requests.value = requests.value.map((request) =>
      request.id === id ? { ...request, ...changes } : request,
    )
  }

  const byTime = (a: Viewing, b: Viewing) => a.at.localeCompare(b.at)

  function saveViewing(draft: ViewingDraft, id?: string): void {
    const rest = viewings.value.filter((viewing) => viewing.id !== id)
    const viewing: Viewing = { ...draft, id: id ?? crypto.randomUUID(), outcome: null }
    viewings.value = [...rest, viewing].sort(byTime)
  }

  function setOutcome(id: string, outcome: Outcome): void {
    viewings.value = viewings.value.map((viewing) =>
      viewing.id === id ? { ...viewing, outcome } : viewing,
    )
  }

  /** Geri alma: o anki kayıtlar saklanır, dönen işlev onlara döner. */
  function snapshot(): () => void {
    const saved = [listings.value, requests.value, viewings.value] as const
    return () => {
      ;[listings.value, requests.value, viewings.value] = saved
    }
  }

  return {
    agents,
    listings,
    requests,
    viewings,
    now,
    districts: districtNames,
    findListing,
    findRequest,
    agentName,
    addListing,
    updateListing,
    setReserved,
    closeListing,
    addRequest,
    updateRequest,
    saveViewing,
    setOutcome,
    snapshot,
  }
})
