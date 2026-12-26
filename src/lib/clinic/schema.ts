import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-clinic`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
const percent = z.number().min(0).max(100)
/** 하루 안의 시각. 0시부터 센 분이고 10분 단위다. DB 의 한 칸이 10분이라 그보다 잘게 쓰지 않는다. */
const minute = z.number().int().min(0).max(1440).multipleOf(10, '시간은 10분 단위로 정해 주세요.')
const length = (min: number, max: number, name: string) =>
  z.number().int().min(min, `${name}은 ${min}분부터 정할 수 있어요.`).max(max, `${name}은 ${max}분까지 정할 수 있어요.`).multipleOf(10, `${name}은 10분 단위로 정해 주세요.`)
const itemId = z.string().min(1).max(40)

/** 사진 한 장. 자리마다 비율이 정해져 있으므로 새 사진도 견본과 같은 비율로 준비한다. */
export const imageSchema = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
})
const guides = (max: number) => z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)

/** 진료 하나. minutes 는 예약표에서 차지하는 시간이다. */
export const treatmentSchema = z.object({
  id: itemId,
  name: text(20, '진료 이름'),
  summary: text(60, '한 줄 설명'),
  minutes: length(10, 240, '걸리는 시간'),
  /** 세로 4:5 */
  image: imageSchema,
  /** 어떤 때 보는지 */
  when: text(200, '어떤 때'),
  steps: z.array(text(60, '순서')).max(6, '순서는 여섯 줄까지 적을 수 있어요.'),
  /** 부작용과 주의할 점. 의료광고에서 빠지면 안 되는 내용이라 비워 둘 수 없다. */
  caution: text(300, '주의할 점'),
})
/** 고민 하나. 고르면 상담할 진료를 차례대로 보여 준다. */
export const concernSchema = z.object({
  id: itemId,
  name: text(10, '고민'),
  line: text(60, '고민 설명'),
  /** 넓은 화면의 가로 3:2 와 휴대폰의 세로 4:5. 같은 장면을 따로 만들어 얼굴이 잘리지 않게 한다. */
  image: imageSchema,
  mobileImage: imageSchema,
  treatmentIds: z.array(itemId).min(1, '고민마다 진료를 하나 넘게 골라 주세요.').max(4),
})

const weekHour = z
  .object({ open: z.boolean(), opensAt: minute, closesAt: minute, lunch: z.boolean() })
  .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '닫는 시각은 여는 시각보다 뒤여야 해요.')

/** 병원 정보와 첫 화면. 한 벌만 있어서 JSON 하나로 저장한다. */
export const clinicSchema = z
  .object({
    /** 크게 쓰는 영어 이름. 로고 글자다. */
    name: text(12, '영어 이름'),
    koreanName: text(20, '한글 이름'),
    /** 둘 다 세로 2:3. 휴대폰 사진은 얼굴 둘레를 더 비운 것이다. */
    hero: z.object({ title: text(40, '첫 화면 글'), text: optional(80), image: imageSchema, mobileImage: imageSchema }),
    concerns: z.array(concernSchema).min(1, '고민을 하나 넘게 적어 주세요.').max(8, '고민은 여덟 개까지 넣을 수 있어요.'),
    treatments: z.array(treatmentSchema).min(1, '진료를 하나 넘게 적어 주세요.').max(20, '진료는 스무 개까지 넣을 수 있어요.'),
    /** 비급여 진료비용. 병원 홈페이지에 알려야 하는 내용이다. */
    fees: z.array(z.object({ name: text(40, '항목'), price: text(40, '비용') })).max(60),
    space: z.object({
      title: text(40, '공간 제목'),
      /** 넓은 화면의 가로 3:2 와 휴대폰의 세로 2:3 */
      image: imageSchema,
      mobileImage: imageSchema,
      scenes: z.array(z.object({ name: text(20, '이름'), text: text(120, '글'), image: imageSchema })).max(10, '열 장까지 넣을 수 있어요.'),
    }),
    hours: z
      .object({
        week: z.array(weekHour).length(7),
        lunch: z.object({ from: minute, to: minute }),
        closures: z
          .array(
            z.object({
              day: z.string().refine((value) => isDay(value) || isDay(`2028-${value}`), '쉬는 날을 12-25 나 2027-02-08 처럼 적어 주세요.'),
              name: text(20, '쉬는 까닭'),
            }),
          )
          .max(80),
      })
      .refine(({ lunch }) => lunch.from < lunch.to, '점심이 끝나는 시각은 시작보다 뒤여야 해요.'),
    booking: z.object({
      step: length(10, 60, '시각 간격'),
      buffer: length(0, 60, '정리 시간'),
      lead: z.number().int().min(0).max(2880, '이틀 전까지 정할 수 있어요.'),
      months: z.number().int().min(1, '한 달부터 정할 수 있어요.').max(6, '여섯 달까지 정할 수 있어요.'),
    }),
    guides: guides(8),
    location: z.object({
      address: text(100, '주소'),
      map: imageSchema,
      mapUrl: link,
      x: percent,
      y: percent,
      image: imageSchema,
      guides: guides(6),
    }),
    contact: z.object({
      phone: text(20, '전화'),
      email: optional(80),
      owner: optional(20),
      businessNumber: optional(20),
      licenseNumber: optional(40),
    }),
  })
  .superRefine(({ treatments, concerns }, context) => {
    const ids = new Set(treatments.map(({ id }) => id))
    if (ids.size !== treatments.length) context.addIssue({ code: 'custom', path: ['treatments'], message: '같은 진료가 두 번 들어 있어요.' })
    for (const concern of concerns)
      if (concern.treatmentIds.some((id) => !ids.has(id)))
        context.addIssue({ code: 'custom', path: ['concerns'], message: `‘${concern.name}’에 지운 진료가 남아 있어요. 다시 골라 주세요.` })
  })

/** 의료진 한 명. 일하는 시간은 표의 칸으로, 소개와 사진은 JSON 으로 저장한다. */
export const doctorSchema = z.object({
  name: text(20, '이름'),
  role: optional(20),
  line: optional(60),
  intro: optional(300),
  photo: imageSchema.nullable(),
  /** 자격과 약력. 확인한 것만 적는다. */
  career: z.array(text(60, '약력')).max(12, '약력은 열두 줄까지 적을 수 있어요.'),
  treatmentIds: z.array(itemId).min(1, '맡는 진료를 하나 넘게 골라 주세요.').max(20),
  /** 일요일부터 토요일까지 일하는 시간. 점심시간과 병원이 쉬는 날은 병원 정보에서 저절로 뺀다. */
  week: z
    .array(
      z
        .object({ open: z.boolean(), opensAt: minute, closesAt: minute })
        .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '끝나는 시각은 시작보다 뒤여야 해요.'),
    )
    .length(7),
  active: z.boolean(),
})

/** 예약할 때 더 묻는 것. 업종마다 다르므로 코드가 아니라 표에 둔다. */
export const questionSchema = z
  .object({
    label: text(40, '질문'),
    kind: z.enum(['choice', 'text']),
    options: z.array(text(30, '고를 것')).max(10),
    required: z.boolean(),
  })
  .refine((value) => value.kind === 'text' || value.options.length > 1, {
    path: ['options'],
    error: '고를 것을 둘 넘게 적어 주세요.',
  })
export const questionsSchema = z.array(questionSchema.and(z.object({ id: z.string().max(60).nullable() }))).max(8)

export const BOOKING_STATUS = { requested: '신청', confirmed: '확정', cancelled: '취소', done: '진료 완료' } as const
export const bookingStatus = z.enum(['requested', 'confirmed', 'cancelled', 'done'])

export const phoneSchema = z.string().transform(formatPhone).refine(isPhone, '전화번호를 확인해 주세요.')

export const bookingSchema = z.object({
  doctorId: z.string().min(1).max(60),
  treatmentId: itemId,
  day: z.string().refine(isDay, '날짜를 골라 주세요.'),
  /** 시작하는 시각(0시부터 분) */
  start: minute,
  name: text(20, '이름'),
  phone: phoneSchema,
  memo: optional(300),
  answers: z.record(z.string().max(60), z.string().trim().max(200)),
  /** 고객이 본 시간. 그 사이 진료 시간이 바뀌었으면 받지 않고 다시 보여 준다. */
  minutes: z.number().int(),
  agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
  /** 피부 고민과 복용 약은 건강 정보라 개인정보와 따로 동의를 받는다. */
  sensitiveAgreed: z.literal(true, '건강 정보를 쓰는 데 동의해 주세요.'),
})
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}
