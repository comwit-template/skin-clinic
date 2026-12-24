'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { presentDoctorInput, clinicAction } from '@/server/clinic'
import type { AdminDoctorAPI } from '../types'

const _findAll: AdminDoctorAPI['findAll'] = () =>
  clinicAction(async () => {
    await requireAdmin()
    const rows = await resourceRepository.findAll()
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return rows.map((row) => ({ ...presentDoctorInput(row, rates.get(row.id)!), id: row.id }))
  })

export const findAll = createAction(_findAll)
