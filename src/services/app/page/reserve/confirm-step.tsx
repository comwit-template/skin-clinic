'use client'

import { clockLabel, dayLabel, type Day } from '@/lib/booking'
import type { Doctor, Question, Treatment } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle } from '@/services/app/_components'
import type { Person } from './person-step'

export function ConfirmStep({ visit, person, questions }: { visit: { treatment: Treatment; doctor: Doctor; day: Day; start: number }; person: Person; questions: Question[] }) {
  const { treatment, doctor, day, start } = visit
  const rows = [
    ['진료', `${treatment.name}, ${treatment.minutes}분쯤`],
    ['의사', `${doctor.name} ${doctor.role}`],
    ['시각', `${dayLabel(day)} ${clockLabel(start)}`],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['미리 하고 싶은 말', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>이대로 신청할까요?</h1>
      <dl className="mt-7 border-t border-border">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-9 text-title-md font-medium">신청한 다음에는</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">병원에서 확인하고 전화나 문자로 확정을 알려 드려요. 비용은 진료를 본 날 병원에서 내요.</p>
      <h2 className="mt-7 text-title-md font-medium">미리 알아 두세요</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">{treatment.caution}</p>
      {sampleSite ? <p className="mt-8 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">지금은 견본이라 신청해도 병원에 접수되지 않고 이 브라우저에만 남아요.</p> : null}
    </>
  )
}
