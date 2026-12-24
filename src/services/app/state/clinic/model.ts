import { model, query } from '@comwit/state'
import type { ClinicView } from '@/lib/clinic'
import { clinicApi } from '../source'
import type { ClinicState } from './types'

export const clinic = model<ClinicState>({
  view: query<ClinicView | null>({ initialData: null, queryFn: () => clinicApi.find() }),
})
