import type { Service, Specialist } from '../appointments'

export const services: Service[] = [
  { id: 'intro', minutes: 30, price: 600 },
  { id: 'physio', minutes: 60, price: 1500 },
  { id: 'manual', minutes: 90, price: 2100 },
  { id: 'therapy', minutes: 60, price: 1800 },
  { id: 'nutrition', minutes: 60, price: 1200 },
  { id: 'check', minutes: 30, price: 500 },
]

export const specialists: Specialist[] = [
  {
    id: 'derya',
    name: 'Derya Sezer',
    role: 'physio',
    serviceIds: ['intro', 'physio', 'manual', 'check'],
    dayOff: 0,
  },
  {
    id: 'onur',
    name: 'Onur Baykal',
    role: 'physio',
    serviceIds: ['intro', 'physio', 'manual', 'check'],
    dayOff: 1,
  },
  {
    id: 'selin',
    name: 'Selin Tunç',
    role: 'psychology',
    serviceIds: ['intro', 'therapy'],
    dayOff: 0,
  },
  {
    id: 'can',
    name: 'Can Uslu',
    role: 'nutrition',
    serviceIds: ['intro', 'nutrition', 'check'],
    dayOff: 3,
  },
]
