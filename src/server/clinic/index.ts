import 'server-only'
import { z } from 'zod'
import {
  bookableUntil, dayOf, daysFrom, isDay, joinSlots, kstNow, timeOf, workSpans, type Day, type DaySheet, type Minute, type Now, type Rate,
} from '@/lib/booking'
import { clinicSchema, weekRates, type Booking, type Clinic, type Doctor, type DoctorInput, type Treatment } from '@/lib/clinic'
import { kstDateTime } from '@/lib/kst'
import { ActionError } from '@/lib/utils'
import { config } from '@/server/config'
import { resourceRepository, siteRepository, slotRepository } from '@/server/repository'
import type { BookingRow } from '@/server/repository/booking'
import type { ResourceInput, ResourceRow } from '@/server/repository/resource'

type DoctorContent = Pick<DoctorInput, 'role' | 'line' | 'intro' | 'photo' | 'career' | 'treatmentIds'>
/** 예약에 남기는 진료. 이름과 시간은 나중에 바뀌어도 예약한 때의 것을 보여 준다. */
type VisitLine = { label: string; amount: number; minutes: number }

export async function readClinic(): Promise<Clinic> {
  const content = await siteRepository.find()
  if (!content) throw new ActionError('병원 정보가 아직 없어요. 견본을 먼저 옮겨 주세요.')
  return clinicSchema.parse(JSON.parse(content))
}

const REST = { open: false, opensAt: 600, closesAt: 1140 }
export const presentDoctorInput = (row: ResourceRow, rates: Rate[]): DoctorInput => ({
  ...(JSON.parse(row.content) as DoctorContent),
  name: row.name,
  active: row.active,
  week: Array.from({ length: 7 }, (_, day) => {
    const rate = rates.find((item) => item.day === String(day))
    return rate ? { open: rate.open, opensAt: rate.opensAt, closesAt: rate.closesAt } : REST
  }),
})

export function presentDoctor(row: ResourceRow, rates: Rate[]): Doctor {
  const { active: _active, ...doctor } = presentDoctorInput(row, rates)
  return { ...doctor, id: row.id, slug: row.slug }
}

/** 화면의 의료진을 자원 한 줄로 바꾼다. 의료진은 시간 단위 자원이고 한 번에 한 분만 본다. */
export function toResource(doctor: DoctorInput): { input: ResourceInput; rates: Rate[] } {
  const { name, active, week, ...content } = doctor
  return {
    rates: weekRates(week),
    input: { name, active, unit: 'time', basePeople: 1, maxPeople: 1, extraPrice: 0, minLength: 10, maxLength: 240, content: JSON.stringify(content satisfies DoctorContent) },
  }
}

export type SheetDetail = DaySheet & {
  /** 막은 시간. id 로 다시 연다. */
  blocks: { id: string; from: Minute; to: Minute; reason: string }[]
  visits: { id: string; from: Minute; to: Minute; name: string; status: string; treatment: string }[]
}

/** 의료진마다의 하루를 읽는다. 예약한 사람이 들어 있으므로 손님 화면에는 `publicSheets` 를 거쳐 내보낸다. */
export async function readSheets(clinic: Clinic, resourceIds: string[], from: Day, to: Day): Promise<Map<string, SheetDetail[]>> {
  const days = daysFrom(from, to)
  const [rates, taken] = await Promise.all([
    resourceRepository.findRates(resourceIds, days),
    slotRepository.findTaken(resourceIds, from, to),
  ])
  return new Map(
    resourceIds.map((id) => {
      const mine = Map.groupBy(taken.filter((row) => row.resourceId === id), (row) => dayOf(row.slot))
      return [
        id,
        days.map((day) => {
          const rows = mine.get(day) ?? []
          const spans = (key: 'bookingId' | 'blockId') => [...Map.groupBy(rows.filter((row) => row[key]), (row) => row[key]!)]
          const ends = (list: typeof rows) => {
            const minutes = list.map(({ slot }) => timeOf(slot))
            return { from: Math.min(...minutes), to: Math.max(...minutes) + 10 }
          }
          return {
            day,
            windows: workSpans(clinic.hours, rates.get(id) ?? [], day),
            busy: joinSlots(rows.map(({ slot }) => timeOf(slot))),
            blocks: spans('blockId').map(([blockId, list]) => ({ id: blockId, ...ends(list), reason: list[0].reason ?? '' })),
            visits: spans('bookingId').map(([bookingId, list]) => {
              const { name, status, lines } = list[0].booking!
              return { id: bookingId, ...ends(list), name, status, treatment: (JSON.parse(lines) as VisitLine[])[0]?.label ?? '' }
            }),
          }
        }),
      ]
    }),
  )
}

export const publicSheets = (sheets: SheetDetail[]): DaySheet[] => sheets.map(({ day, windows, busy }) => ({ day, windows, busy }))

/** 예약을 받는 기간. 오늘부터 정해 둔 달까지. */
export function bookableRange(clinic: Clinic): { now: Now; until: Day } {
  const now = kstNow()
  return { now, until: bookableUntil(now.day, clinic.booking.months) }
}

export const visitLines = (treatment: Treatment): string =>
  JSON.stringify([{ label: treatment.name, amount: 0, minutes: treatment.minutes }] satisfies VisitLine[])

export function presentBooking(row: BookingRow): Booking {
  const [line] = JSON.parse(row.lines) as VisitLine[]
  return {
    id: row.id,
    code: row.code,
    doctorId: row.resourceId,
    doctorName: row.resourceName,
    treatment: line?.label ?? '',
    minutes: line?.minutes ?? 0,
    day: dayOf(row.startsAt),
    start: timeOf(row.startsAt),
    name: row.name,
    phone: row.phone,
    memo: row.memo,
    answers: JSON.parse(row.answers) as Booking['answers'],
    status: row.status,
    createdLabel: kstDateTime(row.createdAt).slice(0, -3),
  }
}

/** 관리자가 한 번에 고칠 수 있는 날짜 묶음 */
export const dayList = z.array(z.string().refine(isDay)).min(1, '날짜를 골라 주세요.').max(31, '한 번에 31일까지 고칠 수 있어요.')

/** 올린 파일만 저장한다. 다른 사이트의 사진 주소는 받지 않는다. */
export function assertUploaded(value: unknown): void {
  if (Array.isArray(value)) return value.forEach(assertUploaded)
  if (!value || typeof value !== 'object') return
  const base = config.COMWIT_STORAGE_PUBLIC_BASE_URL?.replace(/\/$/, '')
  for (const [key, child] of Object.entries(value)) {
    if ((key === 'url' || key === 'thumb') && typeof child === 'string') {
      if (!base || !child.startsWith(`${base}/`))
        throw new ActionError('올린 사진만 쓸 수 있어요. 사진을 다시 올려 주세요.')
    } else assertUploaded(child)
  }
}

export const pageRequest = z.object({
  page: z.number().int().min(1).max(10000),
  limit: z.number().int().min(1).max(50),
})
export const recordId = z.uuid()

/** 입력 오류는 사람이 읽는 말로, 나머지 오류는 내용을 숨기고 돌려준다. SQL 오류에는 보낸 내용이 섞일 수 있다. */
export async function clinicAction<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work()
  } catch (error) {
    if (error instanceof ActionError) throw error
    if (error instanceof z.ZodError)
      throw new ActionError(error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    console.error('[clinic]', error instanceof Error ? error.name : 'UnknownError')
    throw new ActionError('요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.')
  }
}
