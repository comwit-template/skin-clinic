'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { recordId, clinicAction } from '@/server/clinic'
import type { AdminDoctorAPI } from '../types'

const _reorder: AdminDoctorAPI['reorder'] = (ids) =>
  clinicAction(async () => {
    await requireAdmin()
    await resourceRepository.reorder(z.array(recordId).max(100).parse(ids))
  })

export const reorder = createAction(_reorder)
