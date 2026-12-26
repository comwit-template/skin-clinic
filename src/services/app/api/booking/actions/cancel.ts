'use server'

import { formatPhone } from '@/lib/booking'
import { readCode } from '@/lib/clinic'
import { ActionError, createAction } from '@/lib/utils'
import { bookingRepository } from '@/server/repository'
import { presentBooking, clinicAction } from '@/server/clinic'
import type { BookingAPI } from '../types'

const _cancel: BookingAPI['cancel'] = (code, phone) =>
  clinicAction(async () => {
    const row = await bookingRepository.findByCode(readCode(String(code)), formatPhone(String(phone)))
    if (!row) throw new ActionError('예약 내역을 찾을 수 없습니다.')
    if (row.status !== 'requested' || !(await bookingRepository.setStatus(row, 'time', 'cancelled')))
      throw new ActionError('이미 확정된 예약은 전화로 취소해 주세요.')
    return presentBooking({ ...row, status: 'cancelled' })
  })

export const cancel = createAction(_cancel)
