import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import { temporaryDb } from './helpers'

const context = vi.hoisted(() => ({ db: null as Database | null }))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))

import { sampleFiles, seedClinic } from '../scripts/seed/clinic'
import { sampleBooking, sampleData, sampleClinicApi } from '@/lib/sample-clinic'
import { questionRepository, resourceRepository, siteRepository } from '@/server/repository'
import { booking } from '@/services/app/api/booking'
import { clinic } from '@/services/app/api/clinic'

const BASE = 'https://assets.invalid'
const uploads = Object.fromEntries(sampleFiles().map((file) => [file, BASE + file]))
/** 저장소 주소와 새로 붙은 id 만 빼면 견본과 같아야 한다. */
const same = (value: unknown) =>
  JSON.parse(JSON.stringify(value), function (key, child) {
    if (key === 'id') return undefined
    return typeof child === 'string' ? child.replace(BASE, '') : child
  })

const everything = sampleData.doctors.length + sampleData.questions.length

let close: () => void
beforeEach(async () => {
  const temporary = await temporaryDb()
  context.db = temporary.db
  close = temporary.close
})
afterEach(() => close())

it('옮긴 뒤 손님 화면의 내용이 견본과 같다', async () => {
  expect(await seedClinic(uploads)).toEqual({ added: everything, clinicKept: false })
  const [mine, theirs] = await Promise.all([clinic.find(), sampleClinicApi.find()])
  expect(same(mine)).toEqual(same(theirs))
})

it('의사마다 여는 시간이 견본과 같고, 견본 예약은 옮기지 않아 모든 시각이 비어 있다', async () => {
  await seedClinic(uploads)
  const [mine, theirs, { doctors }] = await Promise.all([booking.calendar(), sampleBooking.calendar(), clinic.find()])
  for (const { id, slug } of doctors) {
    expect(mine.doctors[id].map(({ day, windows }) => [day, windows])).toEqual(theirs.doctors[slug].map(({ day, windows }) => [day, windows]))
    expect(mine.doctors[id].every(({ busy }) => busy.length === 0)).toBe(true)
  }
})

it('다시 실행해도 두 번 들어가지 않고, 고치거나 지운 것을 되돌리지 않는다', async () => {
  await seedClinic(uploads)
  const { clinic: content, questions } = await clinic.find()
  await siteRepository.save({ ...content, koreanName: '우리 의원' })
  await questionRepository.saveAll([{ ...questions[0], label: '고친 질문' }])
  const [doctor] = await resourceRepository.findAll()
  const { id: _id, ...input } = doctor
  await resourceRepository.update(doctor.id, { ...input, name: '고친 이름', active: false }, [{ day: '0', open: true, price: 0, opensAt: 610, closesAt: 700 }])

  expect(await seedClinic(uploads)).toEqual({ added: 0, clinicKept: true })
  const after = await clinic.find()
  expect(after.clinic.koreanName).toBe('우리 의원')
  expect(after.questions.map(({ label }) => label)).toEqual(['고친 질문'])
  expect(after.doctors).toHaveLength(sampleData.doctors.length - 1)
  expect((await resourceRepository.findRates([doctor.id])).get(doctor.id)!).toEqual([{ day: '0', open: true, price: 0, opensAt: 610, closesAt: 700 }])
})

it('사진을 다 올리지 못했으면 아무것도 넣지 않고, 다음 실행이 채운다', async () => {
  const missing = { ...uploads }
  delete missing[sampleFiles()[0]]
  await expect(seedClinic(missing)).rejects.toThrow('아직 올리지 않은')
  expect(await resourceRepository.findAll()).toEqual([])
  expect((await seedClinic(uploads)).added).toBe(everything)
})
