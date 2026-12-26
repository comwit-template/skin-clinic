'use client'

import { useClinic } from '@/services/app/state/clinic'
import { Footer } from './footer'
import { Header } from './header'
import { TabBar } from './tab-bar'

export function AppLayoutClient({ children }: { children: React.ReactNode }) {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  // 실제 모드로 바꿨는데 견본을 옮기지 않은 경우뿐이다. open-clinic 스킬의 순서를 지키면 나오지 않는다.
  if (!clinic.view.data)
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <h1 className="text-title-lg font-light">현재 병원 정보를 확인할 수 없습니다.</h1>
      </main>
    )
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-toast bg-primary px-5 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        본문으로 바로 가기
      </a>
      <Header clinic={clinic.view.data.clinic} />
      <main id="main" className="flex-1">{children}</main>
      <Footer clinic={clinic.view.data.clinic} />
      <TabBar />
    </div>
  )
}
