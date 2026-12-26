'use client'

import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, pageTitle } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useClinic } from '@/services/app/state/clinic'
import { BookingCard } from './booking-card'
import { FindForm } from './find-form'
import { RecentList } from './recent-list'

export default function BookingPage() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  const booking = useBooking((state) => ({ shown: state.shown }))
  if (!clinic.view.data) return null
  if (booking.shown) return <BookingCard booking={booking.shown} clinic={clinic.view.data.clinic} doctor={clinic.view.data.doctors.find(({ id }) => id === booking.shown!.doctorId)} />
  return (
    <div className={cn(container, 'grid gap-12 pt-8 pb-20 sm:pt-14 sm:pb-28 lg:grid-cols-[26rem_1fr] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>예약 확인</h1>
        <p className="mt-2 text-body text-soft-foreground">{sampleSite ? '이 브라우저에 저장한 내역만 조회할 수 있습니다. 저장할 때 받은 예약번호와 입력한 전화번호를 사용하세요.' : '예약번호와 신청 당시의 전화번호를 입력하세요.'}</p>
        <FindForm />
      </div>
      <RecentList />
    </div>
  )
}
