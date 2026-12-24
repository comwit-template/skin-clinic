import { dayState, startsOn, WEEKDAYS, type Day, type DaySheet, type DayState, type Minute, type Rate } from '@/lib/booking'
import type { Clinic, Doctor, DoctorInput, Treatment, VisitCalendar } from './types'

/** 고른 것. 의료진을 고르지 않았으면 null 이고 누구든 괜찮다는 뜻이다. */
export type VisitPick = { treatment: Treatment | null; doctor: Doctor | null }
/** 달력 한 칸. away 는 병원은 열지만 고른 진료나 의료진으로는 받을 시각이 없는 날이다. */
export type VisitDay = { day: Day; state: DayState | 'away' }

export const DAY_NOTE: Record<VisitDay['state'], string> = { open: '가능', full: '마감', closed: '휴진', away: '자리 없음' }

export const doctorsFor = (doctors: Doctor[], { treatment, doctor }: VisitPick): Doctor[] =>
  (doctor ? [doctor] : doctors).filter(({ treatmentIds }) => !treatment || treatmentIds.includes(treatment.id))

const shortest = ({ treatments }: Clinic) => Math.min(...treatments.map(({ minutes }) => minutes))
const sheetOf = (calendar: VisitCalendar, doctor: Doctor, day: Day): DaySheet | undefined =>
  calendar.doctors[doctor.id]?.find((sheet) => sheet.day === day)

/**
 * 첫 화면의 이번 주와 예약 달력이 함께 쓰는 하루하루의 상태.
 * 마감과 휴진은 병원 전체로만 정하므로 무엇을 골랐든, 어느 화면에서 보든 같은 날은 같은 말이 나온다.
 * 고른 진료나 의료진 때문에 받을 수 없는 날은 마감이 아니라 '자리 없음'이다.
 */
export function visitDays(clinic: Clinic, doctors: Doctor[], calendar: VisitCalendar, pick: VisitPick = { treatment: null, doctor: null }): VisitDay[] {
  const days = (calendar.doctors[doctors[0]?.id] ?? []).map(({ day }) => day)
  return days.map((day) => {
    const sheets = doctors.flatMap((doctor) => sheetOf(calendar, doctor, day) ?? [])
    const state = dayState(sheets, shortest(clinic), clinic.booking, calendar.now)
    const picked = pick.treatment || pick.doctor
    return { day, state: state === 'open' && picked && !visitTimes(clinic, doctors, calendar, pick, day).length ? 'away' : state }
  })
}

export type VisitTime = { start: Minute; doctor: Doctor }
/** 그날 고를 수 있는 시각. 누구든 괜찮으면 그 시각에 비어 있는 첫 의료진을 붙인다. */
export function visitTimes({ booking, ...clinic }: Clinic, doctors: Doctor[], calendar: VisitCalendar, pick: VisitPick, day: Day): VisitTime[] {
  const minutes = pick.treatment?.minutes ?? shortest({ booking, ...clinic })
  const times = new Map<Minute, Doctor>()
  for (const doctor of doctorsFor(doctors, pick)) {
    const sheet = sheetOf(calendar, doctor, day)
    if (sheet) for (const start of startsOn(sheet, minutes, booking, calendar.now)) if (!times.has(start)) times.set(start, doctor)
  }
  return [...times].map(([start, doctor]) => ({ start, doctor })).sort((a, b) => a.start - b.start)
}

/** 월 · 화 · 금 처럼 진료하는 요일. 병원이 쉬는 요일은 뺀다. */
export const workDays = (clinic: Clinic, week: DoctorInput['week']): string =>
  [1, 2, 3, 4, 5, 6, 0].filter((day) => week[day].open && clinic.hours.week[day].open).map((day) => WEEKDAYS[day]).join(' · ')

/** 요일마다 일하는 시간을 표에 넣는 줄로 바꾼다. 시간 예약에는 값이 없어 0 으로 둔다. */
export const weekRates = (week: DoctorInput['week']): Rate[] => week.map((hour, day) => ({ ...hour, day: String(day), price: 0 }))

/** 병원이 한 주 가운데 가장 일찍 여는 시각과 가장 늦게 닫는 시각 */
export function openRange({ hours }: Clinic): { from: Minute; to: Minute } {
  const open = hours.week.filter((hour) => hour.open)
  if (!open.length) return { from: 600, to: 1140 }
  return { from: Math.min(...open.map(({ opensAt }) => opensAt)), to: Math.max(...open.map(({ closesAt }) => closesAt)) }
}
