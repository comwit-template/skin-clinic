import { model, query } from '@comwit/state'
import { adminDoctor, type AdminDoctor } from '@/services/admin/api/doctor'
import type { AdminDoctorState } from './types'

export const doctor = model<AdminDoctorState>({
  doctors: query<AdminDoctor[]>({ initialData: [], queryFn: () => adminDoctor.findAll() }),
  busy: false,
})
