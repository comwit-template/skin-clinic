'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import type { Doctor, Treatment } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, sectionTitle } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

export default function Treatments() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { clinic: info, doctors } = clinic.view.data
  return (
    <div className="pb-24 md:pb-36">
      <div className={cn(container, 'pt-8 md:pt-16')}>
        <h1 className={pageTitle}>진료 안내</h1>
        <nav aria-label="진료 고르기" className="no-scrollbar -mx-5 mt-5 overflow-x-auto px-5 md:mx-0 md:mt-8 md:px-0">
          <ul className="flex gap-6 border-b border-border md:gap-9">
            {info.treatments.map(({ id, name }) => (
              <li key={id} className="shrink-0"><a href={`#${id}`} className="flex h-12 items-center text-body text-soft-foreground hover:text-foreground">{name}</a></li>
            ))}
          </ul>
        </nav>
      </div>
      {info.treatments.map((treatment, index) => (
        <TreatmentRow key={treatment.id} treatment={treatment} flip={index % 2 === 1} doctors={doctors.filter(({ treatmentIds }) => treatmentIds.includes(treatment.id))} />
      ))}
      {info.fees.length ? (
        <section id="fees" className={cn(container, 'grid scroll-mt-24 gap-6 pt-24 md:grid-cols-[1fr_1.4fr] md:pt-40')}>
          <div>
            <h2 className={sectionTitle}>비급여 진료비용</h2>
            <p className="mt-3 max-w-sm text-body text-pretty text-soft-foreground">건강보험 적용 대상에서 제외되는 항목입니다. 시술 범위나 횟수에 따라 비용이 달라지는 경우 상담 시 미리 안내합니다.</p>
          </div>
          <dl className="border-t border-border">
            {info.fees.map(({ name, price }) => (
              <div key={name} className="flex justify-between gap-6 border-b border-border py-4 text-body"><dt>{name}</dt><dd className="text-right text-soft-foreground tabular-nums">{price}</dd></div>
            ))}
          </dl>
        </section>
      ) : null}
    </div>
  )
}

function TreatmentRow({ treatment, doctors, flip }: { treatment: Treatment; doctors: Doctor[]; flip: boolean }) {
  return (
    <section id={treatment.id} className={cn(container, 'grid scroll-mt-20 gap-7 pt-14 md:grid-cols-12 md:gap-10 md:pt-32')}>
      <Photo image={treatment.image} alt="" sizes="(min-width: 768px) 42vw, 100vw" className={cn('-mx-5 aspect-[4/5] w-[calc(100%+2.5rem)] max-w-none md:col-span-5 md:mx-0 md:w-full', flip && 'md:order-2 md:col-start-8')} />
      <div className={cn('flex flex-col md:col-span-6', flip ? 'md:order-1 md:col-start-1' : 'md:col-start-7')}>
        <p className="text-label text-muted-foreground tabular-nums">소요 시간 약 {treatment.minutes}분</p>
        <h2 className="mt-1 text-[1.75rem] leading-snug font-light tracking-[-0.02em] md:text-[2.5rem]">{treatment.name}</h2>
        <p className="mt-2 text-body text-soft-foreground md:text-title-md md:font-normal">{treatment.summary}</p>
        <p className="mt-6 max-w-lg text-body text-pretty md:mt-8"><span className="mb-1 block text-label font-medium">진료 대상</span>{treatment.when}</p>
        <ol className="mt-6 max-w-lg border-t border-border md:mt-8">
          {treatment.steps.map((step, index) => (
            <li key={step} className="flex gap-5 border-b border-border py-3.5 text-body"><span className="w-4 font-serif text-muted-foreground tabular-nums">{index + 1}</span>{step}</li>
          ))}
        </ol>
        <div className="mt-6 max-w-lg bg-primary-surface/60 px-5 py-4">
          <h3 className="text-label font-medium">주의사항</h3>
          <p className="mt-1 text-body-sm text-pretty text-soft-foreground">{treatment.caution}</p>
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 md:mt-auto md:pt-8">
          <Button asChild className="h-12 px-7 text-body font-medium"><Link href={`/reserve?treatment=${treatment.id}`}>예약 시간 보기</Link></Button>
          {doctors.length ? <p className="text-label text-muted-foreground">{doctors.map(({ name }) => name).join(' · ')}</p> : null}
        </div>
      </div>
    </section>
  )
}
