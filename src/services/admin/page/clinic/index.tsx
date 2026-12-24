'use client'

import { Skeleton } from '@/lib/components/ui/skeleton'
import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminClinic } from '@/services/admin/state/clinic'
import { ClinicForm } from './clinic-form'

export default function AdminClinic() {
  const clinic = useAdminClinic((state) => ({ content: state.content.load(), busy: state.busy, actions: state.actions }))
  const { data, isError, error } = clinic.content
  return (
    <AdminPage width="4xl">
      <AdminPageHeader title="병원 정보" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data ? <ClinicForm key={JSON.stringify(data.questions.map(({ id }) => id))} initial={data} busy={clinic.busy} onSave={clinic.actions.save} /> : isError ? null : <Skeleton className="h-96 w-full rounded-card" />}
    </AdminPage>
  )
}
