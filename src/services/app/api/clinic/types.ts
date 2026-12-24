import type { ClinicView } from '@/lib/clinic'

export interface ClinicAPI {
  /** 병원 정보, 의료진, 예약할 때 묻는 것. 모든 손님 화면이 함께 쓴다. */
  find: () => Promise<ClinicView>
}
