import type { Query } from '@comwit/state'
import type { ClinicContent } from '@/services/admin/api/clinic'

export type { EditedQuestion, ClinicContent } from '@/services/admin/api/clinic'
export type AdminClinicState = { content: Query<ClinicContent | null>; busy: boolean }
export type AdminClinicActions = { save(content: ClinicContent): Promise<void> }
