'use client'

export * from './types'

import { create } from '@comwit/state'
import { loadActions } from './actions/load'
import { clinic } from './model'
import type { ClinicActions, ClinicState } from './types'

export const useClinic = create<ClinicState, ClinicActions>(clinic, { actions: [loadActions] })
