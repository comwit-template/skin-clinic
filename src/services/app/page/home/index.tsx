'use client'

import { useClinic } from '@/services/app/state/clinic'
import { ConcernFinder } from './concern-finder'
import { DoctorRow } from './doctor-row'
import { Hero } from './hero'
import { SpaceBanner } from './space-banner'
import { VisitGuide } from './visit-guide'

export default function Home() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { clinic: info, doctors } = clinic.view.data
  return (
    <>
      <Hero clinic={info} doctors={doctors} />
      <ConcernFinder clinic={info} />
      <DoctorRow clinic={info} doctors={doctors} />
      <SpaceBanner space={info.space} />
      <VisitGuide clinic={info} />
    </>
  )
}
