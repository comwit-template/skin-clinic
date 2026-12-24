import { addDays, daysFrom, joinSlots, kstNow, weekday, workSpans, type Day, type Minute } from '../../../src/lib/booking'
import { weekRates, type BookingStatus } from '../../../src/lib/clinic'
import { sampleData, sampleVisits } from '../../../src/lib/sample-clinic'
import type { AdminBooking } from '../../../src/services/admin/api/booking'
import type { AdminSheet } from '../../../src/services/admin/api/calendar'
import type { AdminClinicAPI } from '../../../src/services/admin/api/clinic'
import type { AdminDoctor } from '../../../src/services/admin/api/doctor'

type ClinicContent = Awaited<ReturnType<AdminClinicAPI['find']>>
type Block = { id: string; doctorId: string; day: Day; from: Minute; to: Minute; reason: string }

const NAMES = ['김서윤', '이도현', '박하린', '최은재', '정우진', '한지안', '오지안', '윤가온', '강다온', '임세아', '조하율', '서이든', '문채원', '배리안']
const MEMOS = ['볼이 자주 달아올라요. 겨울에 더 심해요.', '', '', '여드름 약을 먹고 있어요.', '', '']

/** 견본 예약 현황에 이름을 붙인 관리자 화면. 시각은 손님 화면과 같다. */
function make() {
  const now = kstNow()
  const doctors: AdminDoctor[] = sampleData.doctors.map(({ slug, ...doctor }) => ({ ...structuredClone(doctor), id: slug }))
  const { treatments, hours } = sampleData.clinic
  const bookings: AdminBooking[] = []
  doctors.forEach((doctor, index) => {
    for (const day of daysFrom(addDays(now.day, -10), addDays(now.day, 45)))
      for (const { start, minutes } of sampleVisits(hours, index, day, workSpans(hours, weekRates(doctor.week), day))) {
        const count = bookings.length
        const fits = treatments.filter((item) => doctor.treatmentIds.includes(item.id) && item.minutes <= minutes)
        const treatment = fits.at(count % 2 ? -1 : count % Math.max(1, fits.length)) ?? treatments[0]
        const passed = day < now.day || (day === now.day && start + minutes < now.minute)
        const status: BookingStatus = passed ? 'done' : count % 4 === 0 ? 'requested' : 'confirmed'
        bookings.push({
          id: `b${count}`, code: `V${String(count % 90 + 10)}K-CLN${2 + (count % 8)}`, doctorId: doctor.id, doctorName: doctor.name, treatment: treatment.name,
          day, start, minutes: treatment.minutes, name: NAMES[count % NAMES.length], phone: '010-0000-0000', memo: MEMOS[count % MEMOS.length],
          answers: [{ label: '이 병원은 처음이세요?', value: count % 3 ? '다녀간 적 있어요' : '처음이에요' }],
          status, note: '', createdLabel: `${addDays(day < now.day ? day : now.day, -1 - (weekday(day) % 3)).replaceAll('-', '. ')}. 14:2${count % 10}`,
        })
      }
  })
  const clinic: ClinicContent = structuredClone({ clinic: sampleData.clinic, questions: sampleData.questions })
  return { now, doctors, blocks: [] as Block[], bookings, clinic }
}

/** 이야기마다 새로 만드는 관리자 자료. 화면에서 고치면 여기 남는다. */
export let data = make()
export const resetData = () => {
  data = make()
}

export function sheetOf(doctor: AdminDoctor, day: Day): AdminSheet {
  const { hours, booking } = data.clinic.clinic
  const visits = data.bookings
    .filter((item) => item.doctorId === doctor.id && item.day === day && item.status !== 'cancelled')
    .map(({ id, start, minutes, name, status, treatment }) => ({ id, from: start, to: start + minutes + booking.buffer, name, status, treatment }))
  const blocks = data.blocks.filter((item) => item.doctorId === doctor.id && item.day === day).map(({ id, from, to, reason }) => ({ id, from, to, reason }))
  const slots = [...visits, ...blocks].flatMap(({ from, to }) => Array.from({ length: (to - from) / 10 }, (_, index) => from + index * 10))
  return { day, windows: workSpans(hours, weekRates(doctor.week), day), busy: joinSlots(slots), visits, blocks }
}
