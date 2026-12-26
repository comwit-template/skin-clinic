'use client'

import { useBooking } from '@/services/app/state/booking'

/** 의료진마다의 하루. 지금 시각이 필요해 브라우저에서 읽으므로 처음에는 null 이다. */
export function useVisits() {
  const booking = useBooking((state) => ({ calendar: state.calendar.load() }))
  const { data, isError, error } = booking.calendar
  return { calendar: data, failed: isError ? (error ?? '예약 시간을 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.') : null }
}
