import type { DoctorInput } from '@/lib/clinic'

export type AdminDoctor = DoctorInput & { id: string }

export interface AdminDoctorAPI {
  /** 숨긴 의료진까지 모두, 보이는 차례대로 */
  findAll: () => Promise<AdminDoctor[]>
  /** id 가 null 이면 새 의료진을 맨 뒤에 만든다. */
  save: (id: string | null, doctor: DoctorInput) => Promise<void>
  /** 보이는 차례를 바꾼다. */
  reorder: (ids: string[]) => Promise<void>
}
