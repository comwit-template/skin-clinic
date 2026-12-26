'use client'

import { clockLabel, dayLabel } from '@/lib/booking'
import { cn } from '@/lib/utils'
import { Photo } from '@/services/app/_components'
import { NextButton, type BarProps } from './next-bar'

/** 넓은 화면의 옆칸. 고른 진료, 의사, 시각을 차례로 채운다. */
export function Summary(props: BarProps) {
  const { treatment, doctor, day, time } = props.draft
  const who = time?.doctor ?? doctor
  if (!treatment) return null
  return (
    <aside aria-label="고른 예약" className="hidden self-start lg:sticky lg:top-28 lg:block">
      <Photo image={who?.photo ?? treatment.image} alt="" sizes="288px" className={cn('aspect-square w-full', who?.photo && 'object-[50%_36%]')} />
      <div className="pt-6">
        <p className="text-title-lg font-normal">{treatment.name}</p>
        <p className="mt-1 text-body text-soft-foreground">소요 시간 약 {treatment.minutes}분</p>
        <dl className="mt-5 border-t border-border text-body">
          {[
            ['담당 의료진', who ? `${who.name} ${who.role}` : '미지정'],
            ['날짜', day ? dayLabel(day) : '–'],
            ['예약 시간', time ? clockLabel(time.start) : '–'],
          ].map(([name, value]) => (
            <div key={name} className="flex justify-between border-b border-border py-3"><dt className="text-muted-foreground">{name}</dt><dd className="tabular-nums">{value}</dd></div>
          ))}
        </dl>
        <div className="mt-6"><NextButton {...props} /></div>
      </div>
    </aside>
  )
}
