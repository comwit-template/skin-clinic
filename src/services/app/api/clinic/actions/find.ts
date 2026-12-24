'use server'

import { createAction } from '@/lib/utils'
import { questionRepository, resourceRepository } from '@/server/repository'
import { presentDoctor, readClinic, clinicAction } from '@/server/clinic'
import type { ClinicAPI } from '../types'

const _find: ClinicAPI['find'] = () =>
  clinicAction(async () => {
    const [clinic, rows, questions] = await Promise.all([
      readClinic(),
      resourceRepository.findAll({ active: true }),
      questionRepository.findAll(),
    ])
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return { clinic, doctors: rows.map((row) => presentDoctor(row, rates.get(row.id)!)), questions }
  })

export const find = createAction(_find)
