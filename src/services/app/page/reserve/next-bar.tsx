'use client'

import { clockLabel, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { sampleSite } from '@/lib/site-mode'
import { Button } from '@/lib/components/ui/button'
import type { Draft, Step } from './use-draft'

export type BarProps = { step: Step; ready: boolean; busy: boolean; draft: Draft; onNext(): void }

const NEXT: Record<Step, string> = { treatment: '예약 시간 선택', time: '예약자 정보 입력', person: '신청 내용 확인', confirm: sampleSite ? '이 브라우저에 저장' : '예약 신청' }

export function NextButton({ step, ready, busy, onNext }: BarProps) {
  return (
    <Button type="button" className="h-13 w-full text-body font-medium" disabled={!ready || busy} onClick={onNext}>
      {busy ? '처리 중…' : NEXT[step]}
    </Button>
  )
}

/** 휴대폰에서 엄지가 닿는 아래에 고른 것과 다음 단추를 늘 둔다. 진료는 누르면 바로 넘어가므로 띠가 없다. */
export function NextBar(props: BarProps) {
  const { treatment, day, time } = props.draft
  if (props.step === 'treatment') return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar flex items-center gap-4 border-t border-border bg-card/95 px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
      <p className="min-w-0 flex-1 leading-snug">
        <span className="block truncate text-label font-medium tabular-nums">{day ? `${shortDay(day)} ${WEEKDAYS[weekday(day)]}${time ? ` ${clockLabel(time.start)}` : ''}` : '날짜 선택'}</span>
        <span className="block truncate text-caption text-muted-foreground">{day && !time ? '예약 시간 선택' : [treatment?.name, time?.doctor.name].filter(Boolean).join(', ')}</span>
      </p>
      <div className="w-40 shrink-0"><NextButton {...props} /></div>
    </div>
  )
}
