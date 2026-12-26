'use server'

import { addDays, momentOf, startProblem } from '@/lib/booking'
import { bookingCode, bookingSchema, readAnswers } from '@/lib/clinic'
import { ActionError, createAction } from '@/lib/utils'
import { bookableRange, clinicAction, presentBooking, presentDoctorInput, readClinic, readSheets, visitLines } from '@/server/clinic'
import { bookingRepository, questionRepository, resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const HOUR = 60 * 60 * 1000
/** 한 번호로 한 시간에 받을 신청과, 홈페이지 전체가 한 시간에 받을 신청. */
const PER_PHONE = 5
const PER_SITE = 60

const _create: BookingAPI['create'] = (request) =>
  clinicAction(async () => {
    const { doctorId, treatmentId, day, start, minutes, agreed: _agreed, sensitiveAgreed: _sensitive, answers, ...person } = bookingSchema.parse(request)
    const [clinic, resource, questions] = await Promise.all([
      readClinic(),
      resourceRepository.findById(doctorId),
      questionRepository.findAll(),
    ])
    const treatment = clinic.treatments.find(({ id }) => id === treatmentId)
    if (!resource?.active || resource.unit !== 'time' || !treatment || !presentDoctorInput(resource, []).treatmentIds.includes(treatmentId))
      throw new ActionError('현재 예약을 받지 않는 진료입니다. 다른 진료를 선택하세요.')
    if (treatment.minutes !== minutes) throw new ActionError('진료 소요 시간이 변경됐습니다. 예약 시간을 다시 선택하세요.')

    const { now, until } = bookableRange(clinic)
    const sheet = day >= now.day && day < until ? (await readSheets(clinic, [doctorId], day, addDays(day, 1))).get(doctorId)![0] : undefined
    const problem = startProblem(sheet, start, minutes, clinic.booking, now)
    if (problem) throw new ActionError(problem)
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new ActionError(read.error)

    const since = new Date(Date.now() - HOUR)
    const [samePhone, all] = await Promise.all([
      bookingRepository.countSince(since, person.phone),
      bookingRepository.countSince(since),
    ])
    if (samePhone >= PER_PHONE || all >= PER_SITE)
      throw new ActionError('지금은 추가 신청이 어렵습니다. 전화로 문의해 주세요.')

    // 위에서 비었는지 본 것은 안내를 위해서다. 겹침은 여기서 표의 기본 키가 막는다.
    const id = await bookingRepository.create('time', {
      ...person,
      code: bookingCode(),
      resourceId: doctorId,
      startsAt: momentOf(day, start),
      endsAt: momentOf(day, start + minutes + clinic.booking.buffer),
      people: 1,
      answers: JSON.stringify(read.answers),
      lines: visitLines(treatment),
      total: 0,
    })
    if (!id) throw new ActionError('다른 분이 먼저 예약했습니다. 다른 예약 시간을 선택하세요.')
    return presentBooking((await bookingRepository.findById(id))!)
  })

export const create = createAction(_create)
