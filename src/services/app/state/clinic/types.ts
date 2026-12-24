import type { Query } from '@comwit/state'
import type { ClinicView } from '@/lib/clinic'

export type ClinicState = { view: Query<ClinicView | null> }
export type ClinicActions = { refresh(): Promise<void> }
