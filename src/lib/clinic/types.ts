import type { z } from 'zod'
import type { DaySheet, Now, Minute, Day } from '@/lib/booking'
import type * as schema from './schema'

export type Clinic = z.infer<typeof schema.clinicSchema>
export type Treatment = z.infer<typeof schema.treatmentSchema>
export type Concern = z.infer<typeof schema.concernSchema>
export type DoctorInput = z.infer<typeof schema.doctorSchema>
export type QuestionInput = z.infer<typeof schema.questionSchema>
export type BookingInput = z.infer<typeof schema.bookingSchema>
export type BookingStatus = z.infer<typeof schema.bookingStatus>

/** 손님 화면의 의료진 */
export type Doctor = Omit<DoctorInput, 'active'> & { id: string; slug: string }
export type Question = QuestionInput & { id: string }
/** 손님 화면이 쓰는 내용 전부. 의료진 수가 적어 한 번에 읽는다. */
export type ClinicView = { clinic: Clinic; doctors: Doctor[]; questions: Question[] }

/** 예약을 받는 날까지 의료진마다의 하루. 누가 예약했는지는 담지 않는다. */
export type VisitCalendar = { now: Now; doctors: Record<string, DaySheet[]> }

export type Booking = {
  id: string
  code: string
  doctorId: string
  doctorName: string
  treatment: string
  day: Day
  start: Minute
  /** 진료에 걸리는 시간. 정리 시간은 넣지 않는다. */
  minutes: number
  name: string
  phone: string
  memo: string
  answers: { label: string; value: string }[]
  status: BookingStatus
  createdLabel: string
}
