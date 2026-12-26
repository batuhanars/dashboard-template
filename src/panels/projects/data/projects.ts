import { personAt } from '@/lib/mocks/people'
import { shiftDate, weekOf } from '@/lib/day'
import { planPhases, type Member, type Project, type Role } from '../projects'

const FIRST_PERSON = 140
// prettier-ignore
const TEAM_ROLES: Role[] = [
  'manager', 'manager', 'designer', 'designer', 'developer', 'developer', 'developer', 'developer', 'tester',
]

/** Başlangıç, bu haftaya göre hafta olarak */
const PROJECTS: { name: string; client: string; start: number; weeks: number; paused?: true }[] = [
  { name: 'Kurumsal site yenileme', client: 'Akasya Mobilya', start: -9, weeks: 14 },
  { name: 'Mobil sipariş uygulaması', client: 'Lezzet Durağı', start: -12, weeks: 20 },
  { name: 'Bayi portalı', client: 'Ege Tarım Makineleri', start: -6, weeks: 16 },
  { name: 'Online randevu sistemi', client: 'Nova Diş Kliniği', start: -10, weeks: 12 },
  { name: 'Depo takip ekranları', client: 'Rota Lojistik', start: -3, weeks: 12 },
  { name: 'Üyelik ve ödeme altyapısı', client: 'Form Spor Merkezi', start: -1, weeks: 10 },
  { name: 'Marka kimliği ve tanıtım sitesi', client: 'Defne Kozmetik', start: 2, weeks: 8 },
  { name: 'Eğitim platformu', client: 'Bilge Kurs', start: -8, weeks: 18, paused: true },
  { name: 'E-ticaret geçişi', client: 'Pamuk Tekstil', start: -26, weeks: 18 },
  { name: 'Müşteri destek ekranı', client: 'Yıldız Elektronik', start: -20, weeks: 12 },
  { name: 'Etkinlik kayıt sitesi', client: 'Kent Kültür Vakfı', start: -17, weeks: 8 },
]

export const createMembers = (): Member[] =>
  TEAM_ROLES.map((role, i) => ({
    id: `member-${i + 1}`,
    name: personAt(FIRST_PERSON + i).name,
    role,
  }))

export function createProjects(members: readonly Member[], today: string): Project[] {
  const managers = members.filter(({ role }) => role === 'manager')
  const thisWeek = weekOf(today)
  return PROJECTS.map(({ name, client, start, weeks, paused }, i) => ({
    id: `project-${i + 1}`,
    name,
    client,
    leadId: managers[i % managers.length]?.id ?? '',
    status: paused ? 'paused' : start + weeks < 0 ? 'done' : 'active',
    phases: planPhases(shiftDate(thisWeek, start * 7), weeks),
  }))
}
