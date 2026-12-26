'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon, CopyIcon, ExternalLinkIcon, PhoneIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { toast } from '@/lib/components/ui/toast'
import { cn } from '@/lib/utils'
import { container, HoursTable, pageTitle, Photo, sectionTitle } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

export default function Location() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { location, contact, name, koreanName, hours, guides } = clinic.view.data.clinic
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-16 md:pb-36')}>
      <h1 className={pageTitle}>오시는 길</h1>
      <div className="mt-7 grid gap-8 md:mt-12 md:grid-cols-12 md:gap-10">
        <div className="relative -mx-5 self-start md:col-span-8 md:mx-0">
          <Photo image={location.map} alt="약도" eager sizes="(min-width: 768px) 66vw, 100vw" className="aspect-[3/2] w-full" />
          <span style={{ left: `${location.x}%`, top: `${location.y}%` }} className="absolute flex -translate-x-1/2 -translate-y-full flex-col items-center">
            <span className="vellum px-4 py-2 font-serif text-title-md leading-none font-light tracking-[0.1em]">{name}</span>
            <span aria-hidden="true" className="h-9 w-px bg-foreground/60" />
            <span aria-hidden="true" className="size-2 rounded-full bg-foreground" />
          </span>
        </div>
        <div className="md:col-span-4">
          <p className="text-title-lg font-normal text-pretty">{location.address}</p>
          <p className="mt-5 flex flex-wrap gap-2">
            <CopyButton text={location.address} />
            {location.mapUrl ? (
              <Button asChild variant="outline" className="h-12 px-5"><Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer"><ExternalLinkIcon /> 지도에서 열기</Link></Button>
            ) : null}
            <Button asChild variant="outline" className="h-12 px-5"><a href={`tel:${contact.phone}`}><PhoneIcon /> {contact.phone}</a></Button>
          </p>
          <Guides rows={location.guides} className="mt-8" />
        </div>
      </div>
      <div className="grid gap-14 pt-20 md:grid-cols-2 md:gap-16 md:pt-32">
        <section>
          <h2 className={sectionTitle}>진료 시간</h2>
          <HoursTable hours={hours} className="mt-5" />
        </section>
        <section>
          <h2 className={sectionTitle}>오시기 전에</h2>
          <Guides rows={guides} className="mt-5" />
        </section>
      </div>
      <Photo image={location.image} alt={`${koreanName} 입구`} sizes="100vw" className="mt-20 -mx-5 aspect-[3/2] w-[calc(100%+2.5rem)] max-w-none md:mx-0 md:mt-32 md:w-full" />
    </div>
  )
}

function Guides({ rows, className }: { rows: { title: string; text: string }[]; className?: string }) {
  return (
    <dl className={cn('border-t border-border', className)}>
      {rows.map(({ title, text }) => (
        <div key={title} className="border-b border-border py-4">
          <dt className="text-body font-medium">{title}</dt>
          <dd className="mt-1 text-body text-pretty text-soft-foreground">{text}</dd>
        </div>
      ))}
    </dl>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      className="h-12 px-5"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast.error('주소를 복사할 수 없습니다. 주소를 길게 눌러 주세요.'),
        )
      }
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? '복사 완료' : '주소 복사'}
    </Button>
  )
}
