'use client'

import Link from 'next/link'
import { workDays, type Clinic, type Doctor } from '@/lib/clinic'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, DoctorPhoto, hasPhotoSlot, sectionTitle, textLink } from '@/services/app/_components'

export function DoctorRow({ clinic, doctors }: { clinic: Clinic; doctors: Doctor[] }) {
  if (!doctors.length) return null
  return (
    <section className={cn(container, 'pt-24 md:pt-40')}>
      <div className="flex items-end justify-between gap-6">
        <h2 className={sectionTitle}>의료진별 진료일</h2>
        <Link href="/doctors" className={cn(textLink, 'shrink-0')}>진료 시간표</Link>
      </div>
      <ul className="no-scrollbar -mx-5 mt-7 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:mt-12 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
        {doctors.map((doctor, index) => (
          <li key={doctor.id} className={cn('shrink-0 snap-start md:w-auto', hasPhotoSlot(doctor) ? 'w-[min(36vw,9rem)]' : 'w-[72vw]', hasPhotoSlot(doctor) && index % 3 === 1 && 'md:mt-20')}>
            <Link href={`/doctors#${doctor.slug}`} className={cn('group block', !hasPhotoSlot(doctor) && 'border-t border-border', focusRing)}>
              {hasPhotoSlot(doctor) ? (
                <span className="block overflow-hidden">
                  <DoctorPhoto
                    doctor={doctor}
                    sizes="(min-width: 768px) 33vw, (min-width: 400px) 144px, 36vw"
                    className={cn('aspect-[2/3] w-full', doctor.photo && 'transition-transform duration-[1.2s] ease-out group-hover:scale-[1.02]')}
                  />
                </span>
              ) : null}
              <span className="mt-4 flex items-baseline gap-2.5 max-md:flex-wrap max-md:gap-y-1 max-md:wrap-anywhere"><span className="text-title-lg font-normal">{doctor.name}</span><span className="text-label text-muted-foreground">{doctor.role}</span></span>
              {doctor.line ? <span className="mt-1 block text-body text-soft-foreground">{doctor.line}</span> : null}
              <span className="mt-1 block text-label text-muted-foreground">{workDays(clinic, doctor.week)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
