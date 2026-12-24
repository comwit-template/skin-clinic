'use client'

import Link from 'next/link'
import { dayLabel, WEEKDAYS, weekday } from '@/lib/booking'
import { DAY_NOTE, visitDays, type Clinic, type Doctor } from '@/lib/clinic'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { useVisits } from '@/services/app/_components'

const DAYS = 7
const cell = 'flex min-h-20 flex-col items-center justify-center gap-0.5 xl:min-h-0 xl:h-11 xl:flex-row xl:justify-start xl:gap-3'

/** 오늘부터 이레. 예약 달력과 같은 함수로 정한 상태를 적고, 누르면 그날로 예약을 시작한다. */
export function WeekList({ clinic, doctors }: { clinic: Clinic; doctors: Doctor[] }) {
  const { calendar, failed } = useVisits()
  if (failed) return null
  const days = calendar ? visitDays(clinic, doctors, calendar).slice(0, DAYS) : null
  return (
    <section aria-label="오늘부터 이레 동안의 예약" className="mt-9 md:mt-12 xl:absolute xl:right-0 xl:bottom-0 xl:mt-0 xl:w-44">
      <ul className="grid grid-cols-7 divide-x divide-border border-y border-border xl:block xl:divide-x-0 xl:divide-y">
        {days
          ? days.map(({ day, state }, index) => {
              const open = state === 'open'
              const body = (
                <>
                  <span className="text-caption text-muted-foreground xl:order-2 xl:text-label">{index ? WEEKDAYS[weekday(day)] : '오늘'}</span>
                  <span className={cn('text-title-md font-normal tabular-nums xl:order-1 xl:w-6 xl:text-body', !open && 'text-subtle-foreground')}>{Number(day.slice(8))}</span>
                  <span className={cn('text-caption xl:order-3 xl:ml-auto xl:text-label', open ? 'font-medium' : 'text-muted-foreground')}>{DAY_NOTE[state]}</span>
                </>
              )
              return (
                <li key={day}>
                  {open ? (
                    <Link href={`/reserve?day=${day}`} aria-label={`${dayLabel(day)} 예약하기`} className={cn(cell, 'transition-colors hover:bg-primary-surface', focusRing)}>{body}</Link>
                  ) : (
                    <span className={cell}>{body}</span>
                  )}
                </li>
              )
            })
          : Array.from({ length: DAYS }, (_, index) => <li key={index} className={cn(cell, 'px-2')}><Skeleton className="h-4 w-full" /></li>)}
      </ul>
    </section>
  )
}
