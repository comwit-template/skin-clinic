import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/clinic'
import { addDays, dayOf, momentOf } from '@/lib/booking'
import { clinicSchema, DAY_NOTE, doctorSchema, questionSchema, visitDays, visitTimes, type VisitPick } from '@/lib/clinic'
import { sampleBooking, sampleCalendar, sampleClinicApi, sampleData } from '@/lib/sample-clinic'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { clinic, doctors, questions } = sampleData
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openings = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(clinicSchema.safeParse(clinic).error).toBeUndefined()
    for (const { slug, ...doctor } of doctors) expect(doctorSchema.safeParse(doctor).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('견본에 의료진 사진과 약력을 넣지 않고 등록한 정보만 허용한다', () => {
    for (const doctor of doctors) {
      expect(doctor).toMatchObject({ photo: null, career: [], role: '', line: '', intro: '' })
    }
    expect(sampleFiles().some((path) => path.includes('/doctor-'))).toBe(false)
    const photo = { url: '/profile.webp', width: 400, height: 600 }
    expect(doctorSchema.parse({ ...doctors[0], photo, career: ['등록한 약력'] })).toMatchObject({ photo, career: ['등록한 약력'] })
  })
  it('쓰는 사진이 모두 있다', () => {
    expect(sampleFiles().filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
  it('진료마다 맡는 의사가 있고, 의사는 있는 진료만 맡는다', () => {
    const ids = clinic.treatments.map(({ id }) => id)
    for (const id of ids) expect(doctors.some(({ treatmentIds }) => treatmentIds.includes(id)), id).toBe(true)
    for (const { slug, treatmentIds } of doctors) expect(treatmentIds.filter((id) => !ids.includes(id)), slug).toEqual([])
  })
  it('의료광고에서 쓰면 안 되는 말이 없고, 진료마다 주의할 점이 있다', () => {
    const words = JSON.stringify([clinic, doctors])
    // 치료 후기, 전후 사진, 할인, 효과 보장, 최고·유일, 확인하지 않은 전문의 표시(의료법 제56조)
    expect(words.match(/후기|전후|할인|이벤트|무료|최고|최초|유일|1위|완치|보장|확실|부작용 없|통증 없|전문의/g)).toBeNull()
    for (const { name, caution } of clinic.treatments) expect(caution.length, name).toBeGreaterThan(20)
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md'])
      expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 두 주 안에 가능한 날과 마감인 날이 함께 있다', async () => {
    const { doctors: views } = await sampleClinicApi.find()
    for (const now of openings) {
      const states = visitDays(clinic, views, sampleCalendar(now)).slice(0, 14).map(({ state }) => state)
      expect(states.filter((state) => state === 'open').length, now.toISOString()).toBeGreaterThan(5)
      expect(states, now.toISOString()).toContain('full')
      expect(states, now.toISOString()).toContain('closed')
    }
  })
  it('같은 날은 언제 봐도 같은 모습이다', () => {
    const [early, late] = [sampleCalendar(new Date('2026-12-24T00:00:00Z')), sampleCalendar(new Date('2026-12-30T00:00:00Z'))]
    for (const [id, sheets] of Object.entries(late.doctors))
      for (const sheet of sheets.slice(0, 40)) expect(sheet).toEqual(early.doctors[id].find(({ day }) => day === sheet.day))
  })
})

describe('첫 화면과 예약 달력은 같은 날을 같은 말로 보여 준다', () => {
  it('무엇을 고르든 마감과 휴진은 첫 화면과 같고, 가능한 날에는 고를 시각이 반드시 있다', async () => {
    const { doctors: views } = await sampleClinicApi.find()
    const picks: VisitPick[] = [null, ...clinic.treatments].flatMap((treatment) => [null, ...views].map((doctor) => ({ treatment, doctor })))
    for (const now of openings.slice(0, 12)) {
      const calendar = sampleCalendar(now)
      const home = visitDays(clinic, views, calendar)
      for (const pick of picks) {
        const page = visitDays(clinic, views, calendar, pick)
        expect(page.map(({ day }) => day)).toEqual(home.map(({ day }) => day))
        page.forEach(({ day, state }, index) => {
          const seen = home[index].state
          if (seen !== 'open' || state !== 'away') expect(DAY_NOTE[state], day).toBe(DAY_NOTE[seen])
          expect(visitTimes(clinic, views, calendar, pick, day).length > 0, `${day} ${state}`).toBe(state === 'open')
        })
      }
    }
  })
  it('두 화면이 모두 visitDays 로만 상태를 정한다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    for (const file of ['page/home/week-list.tsx', 'page/reserve/use-draft.ts']) expect(read(file), file).toContain('visitDays(clinic, doctors, calendar')
    for (const file of ['page/home/week-list.tsx', 'page/reserve/use-draft.ts', '_components/visit-calendar.tsx', 'page/reserve/time-step.tsx'])
      expect(read(file), file).not.toMatch(/dayState|startsOn|'마감'|'휴진'/)
  })
})

describe('견본 예약', () => {
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 신청한 시각이 찬다', async () => {
    const { clinic: info, doctors: views, questions: asked } = await sampleClinicApi.find()
    const treatment = info.treatments.at(-1)!
    const times = async () => {
      const calendar = await sampleBooking.calendar()
      const { day } = visitDays(info, views, calendar, { treatment, doctor: null }).slice(1).find(({ state }) => state === 'open')!
      return { day, times: visitTimes(info, views, calendar, { treatment, doctor: null }, day) }
    }
    const before = await times()
    const [{ start, doctor }] = before.times
    const input = {
      doctorId: doctor.id, treatmentId: treatment.id, day: before.day, start, minutes: treatment.minutes, name: '김결', phone: '01000000000', memo: '',
      answers: Object.fromEntries(asked.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])), agreed: true as const, sensitiveAgreed: true as const,
    }
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ doctorName: doctor.name, treatment: treatment.name, status: 'requested', phone: '010-0000-0000', minutes: treatment.minutes })
    await expect(sampleBooking.create(input)).rejects.toThrow('예약이 마감')
    // 진료와 정리 시간이 끝나는 시각까지 그 의사의 칸이 찬다.
    const sheet = (await sampleBooking.calendar()).doctors[doctor.id].find(({ day }) => day === before.day)!
    const until = start + treatment.minutes + info.booking.buffer
    expect(dayOf(momentOf(before.day, until))).toBe(before.day)
    expect(sheet.busy.some(([from, to]) => from <= start && until <= to)).toBe(true)
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    await expect(sampleBooking.create(input)).resolves.toBeTruthy()
  })
  it('맡지 않는 진료, 바뀐 시간, 동의하지 않은 신청을 받지 않는다', async () => {
    const [doctor] = doctors
    const [treatment] = clinic.treatments
    const other = clinic.treatments.find(({ id }) => !doctor.treatmentIds.includes(id))!
    const input = {
      doctorId: doctor.slug, treatmentId: treatment.id, day: addDays('2026-12-24', 3), start: 600, minutes: treatment.minutes, name: '김결', phone: '01000000000', memo: '',
      answers: {}, agreed: true as const, sensitiveAgreed: true as const,
    }
    await expect(sampleBooking.create({ ...input, treatmentId: other.id, minutes: other.minutes })).rejects.toThrow('받지 않는 진료')
    await expect(sampleBooking.create({ ...input, minutes: 10 })).rejects.toThrow('소요 시간이 변경')
    await expect(sampleBooking.create({ ...input, sensitiveAgreed: false as true })).rejects.toThrow('건강 정보')
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleClinicApi.find()
    await sampleBooking.calendar()
    expect(fetch).not.toHaveBeenCalled()
  })
})
