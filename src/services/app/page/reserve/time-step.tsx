'use client'

import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { DAY_NOTE, type VisitTime } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { pageTitle, Photo, VisitCalendar } from '@/services/app/_components'
import type { Draft } from './use-draft'

export function TimeStep({ draft }: { draft: Draft }) {
  const { treatment, doctor, able, days, askedDay, day, times, time, go } = draft
  const [morning, afternoon] = [times.filter(({ start }) => start < 720), times.filter(({ start }) => start >= 720)]
  return (
    <>
      <h1 className={pageTitle}>언제 오시겠어요?</h1>
      {able.length > 1 ? (
        <div role="radiogroup" aria-label="의료진" className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 md:mx-0 md:mt-8 md:px-0">
          {[null, ...able].map((item) => {
            const on = item?.id === doctor?.id
            return (
              <Button
                key={item?.id ?? 'any'}
                type="button"
                variant="plain"
                size="none"
                role="radio"
                aria-checked={on}
                onClick={() => go({ doctor: item?.slug ?? null, at: null })}
                className={cn('flex h-16 shrink-0 items-center gap-3 rounded-control border pr-5 text-left', on ? 'border-foreground' : 'border-border hover:border-input', !item && 'pl-5')}
              >
                {item ? <Photo image={item.photo} alt="" sizes="64px" className="h-full w-13 object-[50%_32%]" /> : null}
                <span>
                  <span className="block text-body font-medium">{item?.name ?? '누구든 좋아요'}</span>
                  <span className="block text-caption font-normal text-muted-foreground">{item?.role ?? '빈 시각이 가장 많아요'}</span>
                </span>
              </Button>
            )
          })}
        </div>
      ) : null}
      <div className="mt-9 grid gap-10 xl:grid-cols-[1.25fr_1fr] xl:gap-12">
        {days ? <VisitCalendar key={treatment?.id} days={days} value={day} onChange={(next) => go({ day: next, at: null })} /> : <Skeleton className="h-[26rem] w-full" />}
        <div aria-live="polite" id="times" className="scroll-mt-24">
          {day ? (
            <>
              <h2 className="flex h-11 items-center text-title-md font-medium">{dayLabel(day)}</h2>
              <Times name="오전" times={morning} picked={time} onPick={(start) => go({ at: start })} />
              <Times name="오후" times={afternoon} picked={time} onPick={(start) => go({ at: start })} />
            </>
          ) : (
            <p className="text-body text-muted-foreground xl:pt-3">
              {askedDay ? `${dayLabel(askedDay.day)}은 ${askedDay.state === 'away' ? '이 진료를 볼 수 있는 시각이 없어요' : `${DAY_NOTE[askedDay.state]}이에요`}. 다른 날을 골라 주세요.` : '날짜를 고르면 시각이 나와요.'}
            </p>
          )}
        </div>
      </div>
    </>
  )
}

function Times({ name, times, picked, onPick }: { name: string; times: VisitTime[]; picked: VisitTime | null; onPick(start: number): void }) {
  if (!times.length) return null
  return (
    <section className="mt-3">
      <h3 className="text-label text-muted-foreground">{name}</h3>
      <ul className="mt-2 mb-6 grid grid-cols-4 gap-2 xl:grid-cols-3">
        {times.map(({ start }) => {
          const on = picked?.start === start
          return (
            <li key={start}>
              <Button type="button" variant="outline" aria-pressed={on} onClick={() => onPick(start)} className={cn('h-12 w-full px-0 text-body font-normal tabular-nums', on ? 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground' : 'border-border')}>
                {clock(start)}
              </Button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
