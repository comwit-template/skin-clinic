'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRightIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import type { Clinic } from '@/lib/clinic'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, Picture, sectionTitle } from '@/services/app/_components'

/** 고민을 고르면 만날 진료와 걸리는 시간이 사진 앞의 종이 한 장에 나온다. 진료를 누르면 바로 시각을 고른다. */
export function ConcernFinder({ clinic: { concerns, treatments } }: { clinic: Clinic }) {
  const [id, setId] = useState(concerns[0].id)
  const picked = concerns.find((concern) => concern.id === id) ?? concerns[0]
  const found = picked.treatmentIds.flatMap((treatment) => treatments.find((item) => item.id === treatment) ?? [])
  return (
    <section id="concern" className="scroll-mt-15 pt-14 sm:scroll-mt-18 md:pt-24">
      <div className={cn(container, 'grid lg:grid-cols-[minmax(15rem,4fr)_8fr] lg:gap-10')}>
        <div className="lg:flex lg:flex-col">
          <h2 className={sectionTitle}>피부 고민별<br className="max-lg:hidden" /> 진료 안내</h2>
          <ul role="radiogroup" aria-label="피부 고민" className="no-scrollbar -mx-5 mt-5 flex justify-between gap-4 overflow-x-auto px-5 sm:mx-0 sm:px-0 lg:mx-0 lg:mt-auto lg:block lg:px-0">
            {concerns.map((concern) => {
              const on = concern.id === picked.id
              return (
                <li key={concern.id} className="shrink-0">
                  <Button
                    type="button"
                    variant="plain"
                    size="none"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setId(concern.id)}
                    className={cn('h-14 justify-start text-[1.125rem] font-light tracking-[-0.02em] lg:h-auto lg:w-full lg:py-2 lg:text-[clamp(2rem,3.6vw,3.25rem)] lg:leading-[1.25]', on ? 'text-foreground max-lg:border-b max-lg:border-foreground' : 'text-subtle-foreground/75 hover:text-foreground')}
                  >
                    {concern.name}
                  </Button>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="relative max-lg:flex max-lg:flex-col-reverse max-lg:-mx-5 sm:max-lg:-mx-10 lg:-mr-10">
          <div className="relative aspect-[4/5] overflow-hidden bg-secondary md:aspect-[3/2]">
            {concerns.map((concern) => (
              <div key={concern.id} aria-hidden={concern.id !== picked.id} className={cn('absolute inset-0 transition-opacity duration-700 ease-out', concern.id === picked.id ? 'opacity-100' : 'opacity-0')}>
                <Picture image={concern.image} mobileImage={concern.mobileImage} alt="" className="size-full" />
              </div>
            ))}
          </div>
          <div aria-live="polite" className="vellum relative z-10 mx-5 -mb-12 p-5 sm:mx-10 lg:mb-0 lg:absolute lg:bottom-10 lg:-left-16 lg:mx-0 lg:mt-0 lg:w-[25rem] lg:p-8">
            <p className="text-body text-pretty text-soft-foreground">{picked.line}</p>
            <ul className="mt-4 border-t border-foreground/15">
              {found.map((treatment) => (
                <li key={treatment.id} className="border-b border-foreground/15">
                  <Link href={`/reserve?treatment=${treatment.id}`} className={cn('group flex min-h-16 items-center gap-4 py-3', focusRing)}>
                    <span className="min-w-0 flex-1">
                      <span className="block text-title-md font-medium">{treatment.name}</span>
                      <span className="block text-label text-muted-foreground tabular-nums">약 {treatment.minutes}분</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-label font-medium">예약 시간 보기 <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" /></span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-caption text-muted-foreground">진료 선택을 위한 안내로, 의학적 진단을 대신하지 않습니다.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
