import {
  bookableUntil, daysFrom, formatPhone, joinSlots, kstNow, momentOf, slotsOf, startProblem, timeOf, workSpans, type DaySheet, type Rate,
} from '@/lib/booking'
import {
  bookingCode, bookingSchema, readAnswers, readCode, weekRates, type Booking, type Doctor, type VisitCalendar,
} from '@/lib/clinic'
import { kstDateTime } from '@/lib/kst'
import type { BookingAPI } from '@/services/app/api/booking'
import type { ClinicAPI } from '@/services/app/api/clinic'
import { clinic, doctors as items, questions } from './items'
import { keepBookings, keptBookings } from './kept'
import { sampleVisits } from './occupancy'

const doctors: Doctor[] = items.filter(({ active }) => active).map(({ active: _active, ...doctor }) => ({ ...doctor, id: doctor.slug }))

/** 테스트, 스토리, `pnpm seed:clinic` 이 함께 쓰는 견본 내용 */
export const sampleData = { clinic, doctors: items, questions }

export const sampleClinicApi: ClinicAPI = {
  find: async () => structuredClone({ clinic, doctors, questions }),
}

/** 예약이 차지하는 시간. 진료 뒤에 정리하는 시간까지 넣는다. */
const spanOf = (start: number, minutes: number) =>
  slotsOf('time', momentOf('2000-01-01', start), momentOf('2000-01-01', start + minutes + clinic.booking.buffer)).map(timeOf)

export function sampleCalendar(at = new Date()): VisitCalendar {
  const now = kstNow(at)
  const days = daysFrom(now.day, bookableUntil(now.day, clinic.booking.months))
  const mine = keptBookings().filter(({ status }) => status !== 'cancelled')
  const sheets = (doctor: Doctor, index: number, rates: Rate[]): DaySheet[] =>
    days.map((day) => {
      const windows = workSpans(clinic.hours, rates, day)
      const slots = [...sampleVisits(clinic.hours, index, day, windows), ...mine.filter((booking) => booking.doctorId === doctor.id && booking.day === day)]
        .flatMap(({ start, minutes }) => spanOf(start, minutes))
      return { day, windows, busy: joinSlots([...new Set(slots)]) }
    })
  return { now, doctors: Object.fromEntries(doctors.map((doctor, index) => [doctor.id, sheets(doctor, index, weekRates(doctor.week))])) }
}

const same = (booking: Booking, code: string, phone: string) =>
  booking.code === readCode(code) && booking.phone === formatPhone(phone)

/** 실제 API 와 같은 모양의 견본 예약. 규칙은 서버와 같은 함수로 본다. */
export const sampleBooking: BookingAPI = {
  calendar: async () => sampleCalendar(),
  async create(input) {
    const parsed = bookingSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    const { doctorId, treatmentId, day, start, minutes, answers, agreed: _agreed, sensitiveAgreed: _sensitive, ...person } = parsed.data
    const doctor = doctors.find(({ id }) => id === doctorId)
    const treatment = clinic.treatments.find(({ id }) => id === treatmentId)
    if (!doctor || !treatment || !doctor.treatmentIds.includes(treatmentId)) throw new Error('현재 예약을 받지 않는 진료입니다. 다른 진료를 선택하세요.')
    if (treatment.minutes !== minutes) throw new Error('진료 소요 시간이 변경됐습니다. 예약 시간을 다시 선택하세요.')
    const calendar = sampleCalendar()
    const problem = startProblem(calendar.doctors[doctorId].find((sheet) => sheet.day === day), start, minutes, clinic.booking, calendar.now)
    if (problem) throw new Error(problem)
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new Error(read.error)
    const code = bookingCode()
    const booking: Booking = {
      ...person, id: code, code, doctorId, doctorName: doctor.name, treatment: treatment.name, day, start, minutes,
      answers: read.answers, status: 'requested', createdLabel: kstDateTime(new Date()).slice(0, -3),
    }
    keepBookings([booking, ...keptBookings()])
    return booking
  },
  find: async (code, phone) => keptBookings().find((booking) => same(booking, code, phone)) ?? null,
  async cancel(code, phone) {
    const found = keptBookings().find((booking) => same(booking, code, phone))
    if (!found) throw new Error('예약 내역을 찾을 수 없습니다.')
    const cancelled: Booking = { ...found, status: 'cancelled' }
    keepBookings(keptBookings().map((booking) => (booking.id === found.id ? cancelled : booking)))
    return cancelled
  },
}

export { keptBookings } from './kept'
export { fullDay, sampleVisits } from './occupancy'
