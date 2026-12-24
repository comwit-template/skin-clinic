'use client'

import Link from 'next/link'
import { clock, WEEKDAYS, weekday, workSpans, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { weekRates, type Clinic, type Doctor } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, sectionTitle } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

export default function Doctors() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { clinic: info, doctors } = clinic.view.data
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-16 md:pb-36')}>
      <h1 className={pageTitle}>의료진</h1>
      <div className="mt-7 space-y-20 md:mt-14 md:space-y-32">
        {doctors.map((doctor, index) => (
          <section key={doctor.id} id={doctor.slug} className="grid scroll-mt-24 gap-6 md:grid-cols-12 md:gap-10">
            <Photo image={doctor.photo} alt={`${doctor.name} ${doctor.role}`} eager={index === 0} sizes="(min-width: 768px) 42vw, 100vw" className={cn('-mx-5 aspect-[2/3] w-[calc(100%+2.5rem)] max-w-none md:col-span-5 md:mx-0 md:w-full', index % 2 === 1 && 'md:order-2 md:col-start-8')} />
            <div className={cn('flex flex-col md:col-span-6 md:py-4', index % 2 === 1 ? 'md:order-1 md:col-start-1' : 'md:col-start-7')}>
              <p className="text-label text-muted-foreground">{doctor.role}</p>
              <h2 className="mt-1 text-[2rem] leading-tight font-light tracking-[-0.02em] md:text-[3rem]">{doctor.name}</h2>
              <p className="mt-3 text-title-md font-normal text-soft-foreground">{doctor.line}</p>
              <p className="mt-6 max-w-lg text-body text-pretty">{doctor.intro}</p>
              {doctor.career.length ? (
                <ul className="mt-6 max-w-lg border-t border-border text-body text-soft-foreground">
                  {doctor.career.map((line) => <li key={line} className="border-b border-border py-3">{line}</li>)}
                </ul>
              ) : null}
              <p className="mt-6 text-body-sm text-muted-foreground">{info.treatments.filter(({ id }) => doctor.treatmentIds.includes(id)).map(({ name }) => name).join(' · ')}</p>
              <Button asChild className="mt-7 h-12 self-start px-7 text-body font-medium md:mt-auto"><Link href={`/reserve?doctor=${doctor.slug}`}>{doctor.name} 예약</Link></Button>
            </div>
          </section>
        ))}
      </div>
      <Timetable clinic={info} doctors={doctors} />
    </div>
  )
}

/** 의료진마다의 한 주. 점심시간과 병원이 쉬는 요일은 이미 뺀 시간이다. */
function Timetable({ clinic, doctors }: { clinic: Clinic; doctors: Doctor[] }) {
  // 2028-01-03 은 월요일이다. 공휴일을 빼고 요일의 시간만 보려고 정해 둔 한 주를 쓴다.
  const week: Day[] = Array.from({ length: 6 }, (_, index) => `2028-01-0${index + 3}`)
  const hours = { ...clinic.hours, closures: [] }
  return (
    <section className="pt-24 md:pt-40">
      <h2 className={sectionTitle}>진료 시간표</h2>
      <div className="-mx-5 mt-6 overflow-x-auto px-5 md:mx-0 md:mt-8 md:px-0">
        <table className="w-full min-w-[47rem] border-t border-border text-body tabular-nums">
          <thead>
            <tr className="border-b border-border text-label text-muted-foreground">
              <th scope="col" className="sticky left-0 z-raised w-24 bg-background py-3 text-left font-normal">의사</th>
              {week.map((day) => <th key={day} scope="col" className="py-3 text-left font-normal">{WEEKDAYS[weekday(day)]}</th>)}
            </tr>
          </thead>
          <tbody>
            {doctors.map((doctor) => (
              <tr key={doctor.id} className="border-b border-border align-top">
                <th scope="row" className="sticky left-0 z-raised bg-background py-4 text-left font-medium">{doctor.name}</th>
                {week.map((day) => {
                  const spans = workSpans(hours, weekRates(doctor.week), day)
                  return (
                    <td key={day} className="py-4 text-label leading-6 text-soft-foreground">
                      {spans.length ? spans.map(([from, to]) => <span key={from} className="block whitespace-nowrap">{clock(from)}–{clock(to)}</span>) : <span className="text-subtle-foreground">–</span>}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
