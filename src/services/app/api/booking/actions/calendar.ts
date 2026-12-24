'use server'

import { createAction } from '@/lib/utils'
import { bookableRange, clinicAction, publicSheets, readClinic, readSheets } from '@/server/clinic'
import { resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const _calendar: BookingAPI['calendar'] = () =>
  clinicAction(async () => {
    const [clinic, doctors] = await Promise.all([readClinic(), resourceRepository.findAll({ active: true })])
    const { now, until } = bookableRange(clinic)
    const sheets = await readSheets(clinic, doctors.map(({ id }) => id), now.day, until)
    return { now, doctors: Object.fromEntries([...sheets].map(([id, list]) => [id, publicSheets(list)])) }
  })

export const calendar = createAction(_calendar)
