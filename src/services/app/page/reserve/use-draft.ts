'use client'

import { useSearchParams } from 'next/navigation'
import { clock, isDay, minuteOf, type Day } from '@/lib/booking'
import { visitDays, visitTimes, type ClinicView, type VisitCalendar } from '@/lib/clinic'

export const STEPS = ['treatment', 'time', 'person', 'confirm'] as const
export type Step = (typeof STEPS)[number]
export const STEP_NAMES: Record<Step, string> = { treatment: '진료', time: '예약 시간', person: '예약자', confirm: '확인' }

type Change = { treatment?: string | null; doctor?: string | null; day?: Day | null; at?: number | null; step?: Step }

/**
 * 고르는 중인 예약을 주소에 둔다. 뒤로 가기가 앞 단계로 가고, 새로 고쳐도 고른 것이 남는다.
 * 이름과 전화번호 같은 개인정보는 주소에 넣지 않는다.
 */
export function useDraft({ clinic, doctors }: ClinicView, calendar: VisitCalendar | null) {
  const params = useSearchParams()

  // 주소는 누구나 고칠 수 있으므로 지금도 되는 것만 남긴다.
  const treatment = clinic.treatments.find(({ id }) => id === params.get('treatment')) ?? null
  const able = treatment ? doctors.filter(({ treatmentIds }) => treatmentIds.includes(treatment.id)) : doctors
  /** 고른 의료진. null 이면 누구든 괜찮다. */
  const doctor = able.find(({ slug }) => slug === params.get('doctor')) ?? null
  const pick = { treatment, doctor }
  const days = calendar ? visitDays(clinic, doctors, calendar, pick) : null
  const asked = params.get('day')
  const askedDay = asked && isDay(asked) ? (days?.find((item) => item.day === asked) ?? null) : null
  const day = askedDay?.state === 'open' ? askedDay.day : null
  const times = calendar && day ? visitTimes(clinic, doctors, calendar, pick, day) : []
  const at = params.get('at')
  const time = (treatment && at && /^\d{2}:\d{2}$/.test(at) && times.find(({ start }) => start === minuteOf(at))) || null

  const wanted = Math.max(0, STEPS.indexOf((params.get('step') ?? (treatment ? 'time' : 'treatment')) as Step))
  const reachable = !treatment ? 0 : !time ? 1 : STEPS.length - 1
  const step = STEPS[Math.min(wanted, reachable)]

  function go({ at: start, ...change }: Change, how: 'push' | 'replace' = 'replace') {
    const next = new URLSearchParams(window.location.search)
    const entries = Object.entries({ ...change, ...(start === undefined ? {} : { at: start === null ? null : clock(start) }) })
    for (const [key, value] of entries) {
      if (value === null || value === undefined) next.delete(key)
      else next.set(key, value)
    }
    window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', `?${next}`)
    if (how === 'push') window.scrollTo({ top: 0 })
  }
  return { treatment, doctor, able, days, askedDay, day, times, time, step, go }
}
export type Draft = ReturnType<typeof useDraft>
