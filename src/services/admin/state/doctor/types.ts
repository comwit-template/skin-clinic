import type { Query } from '@comwit/state'
import type { DoctorInput } from '@/lib/clinic'
import type { AdminDoctor } from '@/services/admin/api/doctor'

export type { AdminDoctor } from '@/services/admin/api/doctor'
export type AdminDoctorState = { doctors: Query<AdminDoctor[]>; busy: boolean }
export type AdminDoctorActions = {
  /** 저장하면 true. 실패하면 까닭을 알리고 false. */
  save(id: string | null, doctor: DoctorInput): Promise<boolean>
  reorder(ids: string[]): Promise<void>
}
