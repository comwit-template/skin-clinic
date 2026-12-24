'use client'

import Link from 'next/link'
import type { Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { container, HoursTable, Photo, sectionTitle, textLink } from '@/services/app/_components'

export function VisitGuide({ clinic }: { clinic: Clinic }) {
  const { location } = clinic
  return (
    <section className={cn(container, 'grid gap-10 pt-24 pb-24 md:grid-cols-2 md:gap-16 md:pt-40 md:pb-36')}>
      <Photo image={location.image} alt={`${clinic.koreanName} 입구`} sizes="(min-width: 768px) 50vw, 100vw" className="-mx-5 aspect-[3/2] w-[calc(100%+2.5rem)] max-w-none md:mx-0 md:w-full" />
      <div className="md:pt-2">
        <h2 className={sectionTitle}>진료 시간</h2>
        <HoursTable hours={clinic.hours} className="mt-5 md:mt-7" />
        <p className="mt-7 text-body">{location.address}</p>
        <Link href="/location" className={textLink}>오시는 길</Link>
      </div>
    </section>
  )
}
