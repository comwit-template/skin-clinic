'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { questionRepository } from '@/server/repository'
import { readClinic, clinicAction } from '@/server/clinic'
import type { AdminClinicAPI } from '../types'

const _find: AdminClinicAPI['find'] = () =>
  clinicAction(async () => {
    await requireAdmin()
    const [clinic, questions] = await Promise.all([readClinic(), questionRepository.findAll()])
    return { clinic, questions }
  })

export const find = createAction(_find)
