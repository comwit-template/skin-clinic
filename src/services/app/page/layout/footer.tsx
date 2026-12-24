'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Clinic } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

export function Footer({ clinic }: { clinic: Clinic }) {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  const { contact, location } = clinic
  const facts = [
    contact.owner && `대표 ${contact.owner}`,
    contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`,
    contact.licenseNumber && `의료기관 개설신고 ${contact.licenseNumber}`,
  ].filter(Boolean)
  return (
    <footer className="mt-auto overflow-hidden border-t border-border">
      <div className={cn(container, 'grid gap-10 pt-12 md:grid-cols-[1fr_auto] md:pt-16')}>
        <address className="space-y-1.5 text-label text-soft-foreground not-italic">
          <p className="mb-4 text-body text-foreground">{clinic.koreanName}</p>
          <p>{location.address}</p>
          <p><a href={`tel:${contact.phone}`} className="tabular-nums underline-offset-4 hover:underline">{contact.phone}</a></p>
          {contact.email ? <p>{contact.email}</p> : null}
          {facts.length ? <p>{facts.join(' · ')}</p> : null}
        </address>
        <nav aria-label="아래 메뉴">
          <ul className="grid grid-cols-3 gap-x-8 text-label sm:flex">
            {[...menu, { href: '/treatments#fees', label: '비급여 비용' }, { href: '/booking', label: '예약 확인' }].map(({ href, label }) => (
              <li key={href}><Link href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline">{label}</Link></li>
            ))}
          </ul>
        </nav>
        {sampleSite ? <p className="text-caption text-muted-foreground md:col-span-2">견본 사이트예요. 병원과 의료진, 예약 현황은 가상이고 사진은 AI로 만들었어요.</p> : null}
      </div>
      <p aria-hidden="true" className="mt-8 h-[0.95em] text-center font-serif text-[24.5vw] leading-none font-thin whitespace-nowrap text-[var(--line-strong)] select-none md:mt-12">{clinic.name}</p>
    </footer>
  )
}
