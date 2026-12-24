'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { doctor } from './model'
import type { AdminDoctorActions, AdminDoctorState } from './types'

export const useAdminDoctor = create<AdminDoctorState, AdminDoctorActions>(doctor, { actions: [manageActions] })
