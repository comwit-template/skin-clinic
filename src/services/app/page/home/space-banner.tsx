'use client'

import Link from 'next/link'
import type { Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { container, Picture, sectionTitle, textLink } from '@/services/app/_components'

export function SpaceBanner({ space }: { space: Clinic['space'] }) {
  return (
    <section className="pt-24 md:pt-40">
      <Picture image={space.image} mobileImage={space.mobileImage} alt="" className="aspect-[2/3] w-full md:aspect-[3/2] md:max-h-[92svh]" />
      <div className={cn(container, 'flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 pt-6 md:pt-8')}>
        <h2 className={sectionTitle}>{space.title}</h2>
        <Link href="/space" className={textLink}>공간 보기</Link>
      </div>
    </section>
  )
}
