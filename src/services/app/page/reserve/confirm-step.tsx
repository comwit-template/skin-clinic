'use client'

import { clockLabel, dayLabel, type Day } from '@/lib/booking'
import type { Doctor, Question, Treatment } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle } from '@/services/app/_components'
import type { Person } from './person-step'

export function ConfirmStep({ visit, person, questions }: { visit: { treatment: Treatment; doctor: Doctor; day: Day; start: number }; person: Person; questions: Question[] }) {
  const { treatment, doctor, day, start } = visit
  const rows = [
    ['진료', `${treatment.name}, ${treatment.minutes}분`],
    ['담당 의료진', `${doctor.name} ${doctor.role}`],
    ['예약 시간', `${dayLabel(day)} ${clockLabel(start)}`],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['상담 요청 사항', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>신청 내용 확인</h1>
      {sampleSite ? (
        <p className="mt-4 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">
          이 브라우저에만 저장합니다. 병원에 신청서를 보내지 않으며 실제 예약이나 결제는 없습니다.
        </p>
      ) : (
        <p className="mt-4 text-body text-pretty text-soft-foreground">
          병원에서 일정을 확인한 뒤 전화나 문자로 예약 확정 여부를 안내합니다. 진료비는 진료 당일 병원에서 결제합니다.
        </p>
      )}
      <dl className="mt-7 border-t border-border">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-7 text-title-md font-medium">주의사항</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">{treatment.caution}</p>
    </>
  )
}
