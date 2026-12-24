'use server'

import { dayLabel, kstToday, workSpans } from '@/lib/booking'
import { doctorSchema } from '@/lib/clinic'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, clinicAction, readClinic, recordId, toResource } from '@/server/clinic'
import { bookingRepository, resourceRepository } from '@/server/repository'
import type { AdminDoctorAPI } from '../types'

const _save: AdminDoctorAPI['save'] = (id, doctor) =>
  clinicAction(async () => {
    await requireAdmin()
    const parsed = doctorSchema.parse(doctor)
    assertUploaded(parsed)
    const { input, rates } = toResource(parsed)
    if (id === null) {
      await resourceRepository.create(input, rates)
      return
    }
    const doctorId = recordId.parse(id)
    const upcoming = await bookingRepository.upcomingDays(kstToday(), doctorId)
    if (!parsed.active && upcoming.length)
      throw new ActionError('남은 예약이 있는 의료진이에요. 예약을 마치거나 취소한 뒤 숨겨 주세요.')
    if (upcoming.length) {
      const { hours } = await readClinic()
      const before = (await resourceRepository.findRates([doctorId])).get(doctorId)!
      const lost = upcoming.find((day) => workSpans(hours, before, day).length && !workSpans(hours, rates, day).length)
      if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    }
    if (!(await resourceRepository.update(doctorId, input, rates))) throw new ActionError('의료진을 찾지 못했어요.')
  })

export const save = createAction(_save)
