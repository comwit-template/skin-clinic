'use client'

import type { Clinic, Doctor } from '@/lib/clinic'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, Picture } from '@/services/app/_components'
import { WeekList } from './week-list'

/** 이름 글자. 길이가 cqw 라서 두 겹이 늘 같은 크기로 겹친다. */
const word = 'pass pointer-events-none absolute top-[73%] font-serif text-[25.2cqw] leading-none font-extralight whitespace-nowrap select-none md:top-[62%] md:font-thin md:text-[19cqw]'

/**
 * 가운데에 세로 사진 한 장, 그 앞을 이름이 지나간다. 같은 글자를 두 겹 놓는다.
 * 사진 뒤의 겹은 회갈색이고, 사진 안의 겹은 흰색이라 사진 위에서는 얇은 종이처럼 비친다.
 */
export function Hero({ clinic, doctors }: { clinic: Clinic; doctors: Doctor[] }) {
  const { title, text, image, mobileImage } = clinic.hero
  return (
    <section className={cn(container, 'overflow-x-clip pb-14 md:pb-20')}>
      <div className="@container relative">
        <div className="relative md:h-[clamp(36rem,calc(100svh-7.5rem),60rem)]">
          <h1 className={cn(word, 'left-0 text-foreground/75')}>{clinic.name}<span className="sr-only"> {clinic.koreanName}</span></h1>
          <div className="relative ml-[9cqw] aspect-[2/3] w-[82cqw] overflow-hidden md:ml-[33cqw] md:h-full md:w-auto">
            <Picture image={image} mobileImage={mobileImage} alt="" eager className="size-full" />
            {/* 밝은 배경 위에서도 흰 글자가 읽히게 아래쪽만 옅게 누른다. */}
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[52%] bg-[linear-gradient(to_top,rgb(108_90_80/.36),rgb(108_90_80/.24)_45%,transparent)] mix-blend-multiply" />
            <div aria-hidden="true" className="veil absolute inset-0 bg-background/75" />
            <p aria-hidden="true" className={cn(word, '-left-[9cqw] text-white/90 md:-left-[33cqw]')}>{clinic.name}</p>
          </div>
        </div>
        <div className="rise mt-7 md:absolute md:top-[13%] md:left-0 md:mt-0 md:w-[27cqw]">
          <p className="text-[1.625rem] leading-[1.45] font-light tracking-[-0.02em] whitespace-pre-line md:text-[clamp(1.625rem,2.6cqw,2.25rem)]">{title}</p>
          {text ? <p className="mt-2 text-body text-pretty text-soft-foreground md:mt-4 md:max-w-60">{text}</p> : null}
          <a href="#concern" className={cn('mt-6 inline-flex h-12 items-center rounded-pill border border-foreground/40 px-7 text-label font-medium transition-colors hover:bg-foreground hover:text-background max-md:hidden', focusRing)}>고민 고르기</a>
        </div>
        <WeekList clinic={clinic} doctors={doctors} />
      </div>
    </section>
  )
}
