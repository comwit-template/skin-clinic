'use server'

import { dayLabel, kstToday, openSpans } from '@/lib/booking'
import { clinicSchema, questionsSchema } from '@/lib/clinic'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, clinicAction, readClinic } from '@/server/clinic'
import { bookingRepository, questionRepository, siteRepository } from '@/server/repository'
import type { AdminClinicAPI } from '../types'

const _save: AdminClinicAPI['save'] = (content) =>
  clinicAction(async () => {
    await requireAdmin()
    const [clinic, questions] = [clinicSchema.parse(content.clinic), questionsSchema.parse(content.questions)]
    assertUploaded(clinic)
    // 예약이 남은 날을 모르고 쉬는 날로 바꾸지 않게 한다.
    const [before, upcoming] = await Promise.all([readClinic(), bookingRepository.upcomingDays(kstToday())])
    const lost = upcoming.find((day) => openSpans(before.hours, day).length && !openSpans(clinic.hours, day).length)
    if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    await siteRepository.save(clinic)
    await questionRepository.saveAll(questions)
  })

export const save = createAction(_save)
