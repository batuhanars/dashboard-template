import dayjs from 'dayjs'
import { createRandom, type Random } from '@/lib/mocks/random'
import { daysBetween, shiftDate } from '@/lib/day'
import { type Member, type Phase, type PhaseId, type Project, type Role } from '../projects'
import type { Priority, Task, TaskStatus } from '../tasks'

const SEED = 29
/** Teslimi bu kadar gün içinde olan işlere başlanmıştır. */
const STARTED_DAYS = 12
/** Bundan eski gecikme kalmaz: iş geç de olsa bitmiştir. */
const LATE_DAYS = 12

const PHASE_TASKS: Record<PhaseId, { role: Role; titles: string[] }> = {
  discovery: {
    role: 'manager',
    titles: ['İhtiyaç toplantısı', 'Kapsam dokümanı', 'Rakip incelemesi', 'Takvim ve bütçe onayı'],
  },
  design: {
    role: 'designer',
    titles: [
      'Sayfa akışları',
      'Ana sayfa tasarımı',
      'Mobil ekran tasarımları',
      'Renk ve yazı düzeni',
      'Form ekranları',
      'Tasarım sunumu',
    ],
  },
  development: {
    role: 'developer',
    titles: [
      'Proje kurulumu',
      'Giriş ve yetkilendirme',
      'Listeleme sayfaları',
      'Detay sayfası',
      'Ödeme bağlantısı',
      'Yönetim ekranı',
      'Bildirim e-postaları',
      'Arama ve süzgeçler',
      'Rapor ekranı',
    ],
  },
  testing: {
    role: 'tester',
    titles: [
      'Test senaryoları',
      'Mobil uyumluluk testi',
      'Hız ölçümü',
      'Hata düzeltme turu',
      'Müşteri kabul testi',
    ],
  },
  launch: {
    role: 'developer',
    titles: ['Sunucu kurulumu', 'İçerik aktarımı', 'Yayına alma', 'Kullanım eğitimi'],
  },
}
/** Aşaması ne olursa olsun proje sorumlusunun yaptığı işler */
const LEAD_TASKS = ['Tasarım sunumu', 'Müşteri kabul testi', 'İçerik aktarımı', 'Kullanım eğitimi']
const CHECKLISTS = [
  ['Taslak hazırla', 'Ekiple gözden geçir', 'Müşteriye gönder'],
  ['Gereksinimleri netleştir', 'İlk sürümü çıkar', 'Geri bildirimleri işle', 'Son kontrol'],
]
const PRIORITY_ROLLS: [number, Priority][] = [
  [0.25, 'high'],
  [0.7, 'medium'],
  [1, 'low'],
]

/** Hafta sonuna denk gelen günü cumaya çeker. */
function toWorkday(date: string): string {
  const day = dayjs(date).day()
  if (day === 6) return shiftDate(date, -1)
  return day === 0 ? shiftDate(date, -2) : date
}

function pickStatus(due: string, lateRate: number, today: string, random: Random): TaskStatus {
  const left = daysBetween(today, due)
  if (left < -LATE_DAYS) return 'done'
  if (left < 0) {
    if (random.next() >= lateRate) return 'done'
    return random.next() < 0.6 ? 'doing' : 'review'
  }
  if (left > STARTED_DAYS) return 'todo'
  const roll = random.next()
  if (roll < 0.1) return 'done'
  if (roll < 0.3) return 'review'
  return roll < 0.85 ? 'doing' : 'todo'
}

function createChecklist(status: TaskStatus, random: Random) {
  if (random.next() < 0.45) return []
  const items = random.pick(CHECKLISTS)
  const doneCount = { todo: 0, doing: 1, review: items.length - 1, done: items.length }[status]
  return items.map((text, i) => ({ id: `item-${i + 1}`, text, done: i < doneCount }))
}

export function createTasks(
  projects: readonly Project[],
  members: readonly Member[],
  today: string,
): Task[] {
  const random = createRandom(SEED)
  /** Aynı roldekilere sırayla dağıtılır. */
  let turn = 0

  function createTask(project: Project, phase: Phase, index: number, lateRate: number): Task {
    const { role, titles } = PHASE_TASKS[phase.id]
    const span = daysBetween(phase.start, phase.end)
    const due = toWorkday(shiftDate(phase.start, Math.round((span * (index + 1)) / titles.length)))
    const isDone = project.status === 'done'
    const status = isDone ? 'done' : pickStatus(due, lateRate, today, random)
    const doneAt = toWorkday(shiftDate(due, random.int(-2, 3)))
    const people = members.filter((member) => member.role === role)
    const isLeadTask = phase.id === 'discovery' || LEAD_TASKS.includes(titles[index] ?? '')
    const roll = random.next()
    return {
      id: `${project.id}-${phase.id}-${index + 1}`,
      title: titles[index] ?? '',
      projectId: project.id,
      phase: phase.id,
      assigneeId: isLeadTask ? project.leadId : (people[turn++ % people.length]?.id ?? ''),
      priority: PRIORITY_ROLLS.find(([limit]) => roll < limit)?.[1] ?? 'low',
      status,
      due,
      hours: random.int(2, 8) * 2,
      checklist: createChecklist(status, random),
      doneAt: status === 'done' ? (doneAt > today ? today : doneAt) : null,
    }
  }

  return projects
    .flatMap((project, i) => {
      // Her üç projeden biri belirgin biçimde gecikir
      const lateRate = i % 3 === 0 ? 0.75 : 0.15
      return project.phases.flatMap((phase) =>
        PHASE_TASKS[phase.id].titles.map((_, index) => createTask(project, phase, index, lateRate)),
      )
    })
    .sort((a, b) => a.due.localeCompare(b.due))
}
