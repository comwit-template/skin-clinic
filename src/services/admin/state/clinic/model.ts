import { model, query } from '@comwit/state'
import { adminClinic, type ClinicContent } from '@/services/admin/api/clinic'
import type { AdminClinicState } from './types'

export const clinic = model<AdminClinicState>({
  content: query<ClinicContent | null>({ initialData: null, queryFn: () => adminClinic.find() }),
  busy: false,
})
