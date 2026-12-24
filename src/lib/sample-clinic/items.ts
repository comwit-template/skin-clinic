import type { ImageAsset } from '@/lib/image'
import type { Clinic, DoctorInput, QuestionInput } from '@/lib/clinic'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const wide = (name: string): ImageAsset => ({ url: `/clinic/${name}.webp`, width: 1536, height: 1024, thumb: `/clinic/${name}-s.webp` })
const tall = (name: string): ImageAsset => ({ ...wide(name), width: 1024, height: 1536 })
/** 세로 4:5. 휴대폰과 진료 안내에서 쓴다. */
const card = (name: string): ImageAsset => ({ ...wide(name), width: 1024, height: 1280 })
/** 같은 장면의 넓은 화면용과 휴대폰용 */
const both = (name: string) => ({ image: wide(name), mobileImage: card(`${name}-m`) })
const at = (hour: number, minute = 0) => hour * 60 + minute

const day = (opensAt: number, closesAt: number, lunch = true) => ({ open: true, opensAt, closesAt, lunch })

export const clinic: Clinic = {
  name: 'VELLUM',
  koreanName: '벨룸',
  hero: {
    title: '피부를 먼저\n오래 봅니다',
    text: '고민을 고르면 만날 진료와 시각이 나와요.',
    image: tall('hero'),
    mobileImage: tall('hero-m'),
  },
  concerns: [
    { id: 'dry', name: '건조', line: '씻고 나면 당기고, 오후에는 화장이 들떠요.', ...both('dry'), treatmentIds: ['barrier', 'consult'] },
    { id: 'red', name: '붉은기', line: '온도가 바뀌면 볼이 먼저 달아올라요.', ...both('red'), treatmentIds: ['redness', 'consult'] },
    { id: 'spot', name: '잡티', line: '햇볕을 본 자리에 색이 남았어요.', ...both('spot'), treatmentIds: ['pigment', 'consult'] },
    { id: 'pore', name: '모공', line: '코와 볼의 결이 고르지 않아요.', ...both('pore'), treatmentIds: ['texture', 'consult'] },
    { id: 'firm', name: '탄력', line: '턱선과 목의 느낌이 예전과 달라요.', ...both('firm'), treatmentIds: ['lifting', 'consult'] },
  ],
  treatments: [
    {
      id: 'consult', name: '첫 상담', summary: '무엇을 봐야 할지 모를 때 여기서 시작해요.', minutes: 20, image: card('hands-m'),
      when: '처음 오셨거나, 고민이 여러 가지이거나, 다른 병원에서 받던 진료를 이어 가고 싶을 때예요.',
      steps: ['쓰는 화장품과 드시는 약 묻기', '확대경으로 피부 보기', '필요한 진료와 비용 설명'],
      caution: '상담한 날 바로 시술을 받지 않으셔도 돼요. 드시는 약이 있으면 이름을 적어 오시면 좋아요.',
    },
    {
      id: 'barrier', name: '건조 진료', summary: '당김과 각질의 까닭을 찾고 바르는 약을 정해요.', minutes: 30, image: card('water-m'),
      when: '보습제를 발라도 당기거나, 각질이 일거나, 가려움이 이어질 때예요.',
      steps: ['세안과 보습 습관 묻기', '수분과 유분 재기', '바르는 약과 보습제 정하기'],
      caution: '바르는 약은 따갑거나 붉어질 수 있어요. 불편하면 멈추고 알려 주세요.',
    },
    {
      id: 'redness', name: '홍조 진료', summary: '달아오르는 때와 자리를 살펴 진료 방법을 정해요.', minutes: 30, image: card('red-m'),
      when: '볼과 코가 자주 달아오르거나, 붉은기가 며칠씩 이어질 때예요.',
      steps: ['붉어지는 때와 자리 묻기', '피부 상태 사진 남기기', '약이나 레이저 가운데 고르기'],
      caution: '레이저를 하면 붉은기나 붓기, 멍이 며칠 남을 수 있고 드물게 물집이나 색소침착이 생겨요.',
    },
    {
      id: 'pigment', name: '색소 진료', summary: '색이 자리한 깊이를 보고 레이저를 정해요.', minutes: 40, image: card('spot-m'),
      when: '주근깨와 잡티가 신경 쓰이거나, 점의 모양이나 색이 달라졌을 때예요.',
      steps: ['색소의 깊이와 모양 보기', '마취 크림 바르기', '레이저 하고 식히기'],
      caution: '딱지, 붉은기, 색소침착이 생길 수 있어요. 결과는 사람마다 다르고 햇볕을 피하셔야 해요.',
    },
    {
      id: 'texture', name: '피부결 진료', summary: '모공과 흉터의 모양에 맞는 시술을 정해요.', minutes: 50, image: card('pore-m'),
      when: '모공이 도드라져 보이거나, 여드름이 지나간 자리가 남았을 때예요.',
      steps: ['모공과 흉터 모양 보기', '마취 크림 바르기', '시술하고 진정시키기'],
      caution: '붉은기와 붓기, 각질이 일주일쯤 이어질 수 있고 감염이나 색소침착이 생길 수 있어요.',
    },
    {
      id: 'lifting', name: '탄력 진료', summary: '피부 두께와 처진 방향을 보고 시술을 정해요.', minutes: 60, image: card('firm-m'),
      when: '턱선과 볼, 목의 느낌이 달라져 어떤 방법이 있는지 듣고 싶을 때예요.',
      steps: ['피부 두께와 처진 방향 보기', '방법과 비용 견주기', '시술하고 상태 확인'],
      caution: '붓기, 멍, 통증이 생길 수 있고 드물게 화상이나 신경 이상이 생겨요. 느끼는 정도는 사람마다 달라요.',
    },
  ],
  fees: [
    { name: '첫 상담', price: '00,000원 (견본)' },
    { name: '홍조 레이저 1회', price: '000,000원 (견본)' },
    { name: '색소 레이저 1회', price: '000,000원 (견본)' },
    { name: '피부결 시술 1회', price: '000,000원 (견본)' },
    { name: '탄력 시술 1회', price: '000,000원 (견본)' },
    { name: '진단서', price: '00,000원 (견본)' },
  ],
  space: {
    title: '빛이 고르게 드는 방',
    image: wide('corridor'),
    mobileImage: tall('corridor-m'),
    scenes: [
      { name: '기다리는 자리', text: '긴 의자 하나와 물 한 잔을 두었어요.', image: wide('lounge') },
      { name: '상담실', text: '의사와 마주 앉아 이야기해요. 문을 닫으면 밖에 들리지 않아요.', image: wide('consult') },
      { name: '시술실', text: '한 분이 쓰고 나면 침구와 기구를 바꿔요.', image: wide('treat') },
      { name: '세안실', text: '시술 전에 얼굴을 씻고, 끝난 뒤 거울을 보는 곳이에요.', image: tall('basin') },
    ],
  },
  hours: {
    week: [
      { open: false, opensAt: at(10), closesAt: at(15), lunch: false },
      day(at(10), at(19)),
      day(at(10), at(19)),
      day(at(10), at(19)),
      day(at(10), at(20, 30)),
      day(at(10), at(19)),
      day(at(9, 30), at(14, 30), false),
    ],
    lunch: { from: at(13), to: at(14) },
    closures: [
      { day: '01-01', name: '새해 첫날' },
      { day: '03-01', name: '삼일절' },
      { day: '05-05', name: '어린이날' },
      { day: '08-15', name: '광복절' },
      { day: '10-03', name: '개천절' },
      { day: '10-09', name: '한글날' },
      { day: '12-25', name: '성탄절' },
    ],
  },
  booking: { step: 30, buffer: 10, lead: 60, months: 2 },
  guides: [
    { title: '화장은 하고 오셔도 돼요', text: '세안실에서 지우고 볼 수 있어요. 세안제와 수건은 준비해 두었어요.' },
    { title: '드시는 약을 알려 주세요', text: '이름을 모르면 약 봉투를 사진으로 찍어 오세요. 피부 진료와 함께 쓰면 안 되는 약이 있어요.' },
    { title: '늦으면 전화 주세요', text: '10분이 지나면 다음 분 진료가 밀려요. 전화를 주시면 가까운 시각으로 옮겨 드려요.' },
  ],
  location: {
    address: '○○시 ○○구 맑은길 24, 2층 (견본 주소)',
    map: wide('map'),
    mapUrl: '',
    x: 58,
    y: 44,
    image: wide('door'),
    guides: [
      { title: '지하철', text: '○○역 3번 출구로 나와 큰길을 따라 5분쯤 걸으면 흰 벽 건물이 보여요.' },
      { title: '차', text: '건물 뒤쪽에 세 대까지 세울 수 있어요. 자리가 없으면 길 건너 공영 주차장을 써 주세요.' },
      { title: '휠체어와 유아차', text: '뒷문에 턱이 없고 2층까지 승강기로 올라와요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000', licenseNumber: '' },
}

/** 일하는 요일과 시각. 하루를 빼먹으면 쉬는 날이다. 점심시간과 병원이 쉬는 날은 위의 hours 에서 저절로 뺀다. */
const week = (days: Record<number, [from: number, to: number]>): DoctorInput['week'] =>
  Array.from({ length: 7 }, (_, index) => ({ open: index in days, opensAt: days[index]?.[0] ?? at(10), closesAt: days[index]?.[1] ?? at(19) }))

const CAREER = ['자격과 전문 과목을 적는 자리', '수련한 병원을 적는 자리', '학회 활동을 적는 자리']

export const doctors: (DoctorInput & { slug: string })[] = [
  {
    slug: 'seo',
    name: '서윤',
    role: '대표원장',
    line: '묻고 듣는 데 시간을 먼저 써요.',
    intro: '건조와 홍조처럼 오래 이어지는 고민을 주로 봅니다. 쓰는 화장품을 모두 들고 오셔도 괜찮아요.',
    photo: tall('doctor-seo'),
    career: CAREER,
    treatmentIds: ['consult', 'barrier', 'redness', 'lifting'],
    week: week({ 1: [at(10), at(19)], 2: [at(10), at(19)], 4: [at(10), at(20, 30)], 5: [at(10), at(19)] }),
    active: true,
  },
  {
    slug: 'min',
    name: '민도현',
    role: '원장',
    line: '할 것과 하지 않을 것을 나누어 말해요.',
    intro: '색소와 탄력 진료를 맡습니다. 시술을 고르기 전에 비용과 회복 기간부터 말씀드려요.',
    photo: tall('doctor-min'),
    career: CAREER,
    treatmentIds: ['consult', 'pigment', 'texture', 'lifting'],
    week: week({ 1: [at(14), at(19)], 3: [at(10), at(19)], 4: [at(14), at(20, 30)], 5: [at(10), at(19)], 6: [at(9, 30), at(14, 30)] }),
    active: true,
  },
  {
    slug: 'han',
    name: '한소이',
    role: '원장',
    line: '집에서 할 일을 종이에 적어 드려요.',
    intro: '피부결과 색소 진료를 맡습니다. 진료가 끝나면 다음에 올 때까지 바를 것과 쉴 것을 적어 드려요.',
    photo: tall('doctor-han'),
    career: CAREER,
    treatmentIds: ['consult', 'barrier', 'redness', 'pigment', 'texture'],
    week: week({ 2: [at(10), at(19)], 3: [at(10), at(19)], 4: [at(10), at(17)], 6: [at(9, 30), at(14, 30)] }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'first', label: '이 병원은 처음이세요?', kind: 'choice', options: ['처음이에요', '다녀간 적 있어요'], required: true },
  { id: 'medicine', label: '드시는 약이나 알레르기가 있나요?', kind: 'text', options: [], required: false },
]
