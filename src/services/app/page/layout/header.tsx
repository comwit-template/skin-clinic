'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Clinic } from '@/lib/clinic'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

const onScroll = (update: () => void) => {
  addEventListener('scroll', update, { passive: true })
  return () => removeEventListener('scroll', update)
}
const link = cn('flex min-h-11 items-center text-label underline-offset-8 hover:underline', focusRing)

/** 이름은 가운데에 둔다. 홈에서는 첫 사진 앞의 큰 이름이 지나간 뒤에 나타난다. */
export function Header({ clinic }: { clinic: Clinic }) {
  const pathname = usePathname()
  const passed = useSyncExternalStore(onScroll, () => scrollY > innerHeight * 0.55, () => false)
  const moved = useSyncExternalStore(onScroll, () => scrollY > 8, () => false)
  const bare = pathname === '/' && !passed
  return (
    <header className={cn('sticky top-0 z-sticky transition-colors duration-base', moved ? 'border-b border-border/70 bg-background/85 backdrop-blur-xl' : 'border-b border-transparent')}>
      <div className={cn(container, 'grid h-15 grid-cols-[1fr_auto_1fr] items-center gap-4 sm:h-18')}>
        <nav aria-label="주요 메뉴">
          <ul className="flex gap-8">
            {menu.map(({ href, label }) => (
              <li key={href} className={cn(href !== '/location' && 'hidden md:block')}>
                <Link href={href} aria-current={pathname === href ? 'page' : undefined} className={cn(link, pathname === href && 'underline decoration-1')}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link href="/" aria-label={`${clinic.name} ${clinic.koreanName} 첫 화면`} className={cn('flex min-h-11 items-center font-serif text-[1.375rem] leading-none font-light tracking-[0.14em] transition-opacity duration-slow sm:text-[1.625rem]', bare && 'pointer-events-none opacity-0', focusRing)} tabIndex={bare ? -1 : undefined}>
          <span className="-mr-[0.14em]">{clinic.name}</span>
        </Link>
        <div className="flex items-center justify-end gap-8">
          <Link href="/booking" className={link}>예약 확인</Link>
          <Link href="/reserve" className={cn('hidden h-10 items-center rounded-pill bg-primary px-6 text-label font-medium text-primary-foreground transition-colors hover:bg-primary-strong md:flex', focusRing)}>예약</Link>
        </div>
      </div>
    </header>
  )
}
