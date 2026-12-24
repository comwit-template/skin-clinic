'use client'

export * from './types'

import { create } from '@comwit/state'
import { saveActions } from './actions/save'
import { clinic } from './model'
import type { AdminClinicActions, AdminClinicState } from './types'

export const useAdminClinic = create<AdminClinicState, AdminClinicActions>(clinic, { actions: [saveActions] })
