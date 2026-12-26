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
    title: '어떤 진료가\n필요할까요?',
    text: '피부 고민별로 진료 내용과 소요 시간, 예약 가능한 일정을 확인하세요.',
    image: tall('hero'),
    mobileImage: tall('hero-m'),
  },
  concerns: [
    { id: 'dry', name: '건조', line: '세안 후 피부 당김, 각질, 가려움', ...both('dry'), treatmentIds: ['barrier', 'consult'] },
    { id: 'red', name: '붉은기', line: '온도 변화에 따른 열감과 볼 주변의 붉은기', ...both('red'), treatmentIds: ['redness', 'consult'] },
    { id: 'spot', name: '잡티', line: '주근깨, 잡티, 점의 색이나 모양 변화', ...both('spot'), treatmentIds: ['pigment', 'consult'] },
    { id: 'pore', name: '모공', line: '눈에 띄는 모공과 여드름 흉터', ...both('pore'), treatmentIds: ['texture', 'consult'] },
    { id: 'firm', name: '탄력', line: '볼이나 턱선, 목의 탄력 변화', ...both('firm'), treatmentIds: ['lifting', 'consult'] },
  ],
  treatments: [
    {
      id: 'consult', name: '첫 상담', summary: '어떤 진료를 받을지 의료진과 상의합니다.', minutes: 20, image: card('hands-m'),
      when: '처음 방문하거나 피부 고민이 여러 가지일 때, 다른 병원에서 받던 진료를 이어가고 싶을 때',
      steps: ['사용 중인 화장품과 복용약 확인', '확대경으로 피부 상태 확인', '진료 방법과 비용 안내'],
      caution: '상담 당일에 시술을 받을 필요는 없습니다. 복용 중인 약이 있다면 약 이름을 적어 오세요.',
    },
    {
      id: 'barrier', name: '건조 진료', summary: '피부가 당기고 각질이 생기는 원인을 살핍니다.', minutes: 30, image: card('water-m'),
      when: '보습제를 발라도 피부가 당기거나 각질과 가려움이 계속될 때',
      steps: ['세안 방법과 보습 습관 확인', '피부의 수분과 유분 측정', '바르는 약과 보습제 선택'],
      caution: '약을 바른 부위가 따갑거나 붉어질 수 있습니다. 불편하면 사용을 중단하고 병원에 알려 주세요.',
    },
    {
      id: 'redness', name: '홍조 진료', summary: '얼굴이 붉어지는 부위와 시기에 따라 치료 방법을 정합니다.', minutes: 30, image: card('red-m'),
      when: '볼이나 코가 자주 달아오르거나 붉은기가 며칠씩 이어질 때',
      steps: ['홍조가 나타나는 시기와 부위 확인', '피부 상태 촬영', '약물 치료와 레이저 치료 중 선택'],
      caution: '레이저 시술 후 며칠간 붉은기, 붓기, 멍이 남을 수 있습니다. 드물게 물집이나 색소침착이 생길 수 있습니다.',
    },
    {
      id: 'pigment', name: '색소 진료', summary: '색소의 깊이와 모양에 따라 레이저를 선택합니다.', minutes: 40, image: card('spot-m'),
      when: '주근깨나 잡티가 신경 쓰이거나 점의 모양이나 색이 달라졌을 때',
      steps: ['색소의 깊이와 모양 확인', '마취 크림 도포', '레이저 시술 후 냉각'],
      caution: '딱지, 붉은기, 색소침착이 생길 수 있습니다. 결과는 개인마다 다릅니다. 시술 후에는 햇볕을 피하세요.',
    },
    {
      id: 'texture', name: '피부결 진료', summary: '모공과 흉터의 모양에 맞는 시술을 상담합니다.', minutes: 50, image: card('pore-m'),
      when: '모공이 도드라지거나 여드름 흉터가 남았을 때',
      steps: ['모공과 흉터의 모양 확인', '마취 크림 도포', '시술 후 피부 진정'],
      caution: '붉은기, 붓기, 각질이 일주일가량 이어질 수 있습니다. 감염이나 색소침착이 생길 수 있습니다.',
    },
    {
      id: 'lifting', name: '탄력 진료', summary: '피부 두께와 처짐의 방향을 살펴 시술 방법을 정합니다.', minutes: 60, image: card('firm-m'),
      when: '턱선이나 볼, 목의 탄력 변화로 시술을 고려할 때',
      steps: ['피부 두께와 처짐의 방향 확인', '진료 방법과 비용 비교', '시술 후 피부 상태 확인'],
      caution: '붓기, 멍, 통증의 정도는 개인마다 다릅니다. 드물게 화상이나 신경 이상이 생길 수 있습니다.',
    },
  ],
  fees: [
    { name: '첫 상담', price: '비용 미정' },
    { name: '홍조 레이저 1회', price: '비용 미정' },
    { name: '색소 레이저 1회', price: '비용 미정' },
    { name: '피부결 시술 1회', price: '비용 미정' },
    { name: '탄력 시술 1회', price: '비용 미정' },
    { name: '진단서', price: '비용 미정' },
  ],
  space: {
    title: '진료 공간 안내',
    image: wide('corridor'),
    mobileImage: tall('corridor-m'),
    scenes: [
      { name: '대기실', text: '대기실에 식수를 준비해 두었습니다.', image: wide('lounge') },
      { name: '상담실', text: '상담할 때는 문을 닫고 의료진과 대화합니다.', image: wide('consult') },
      { name: '시술실', text: '한 분이 시술을 마칠 때마다 침구와 기구를 교체합니다.', image: wide('treat') },
      { name: '세안실', text: '시술 전 세안에 필요한 세안제와 수건이 있습니다.', image: tall('basin') },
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
    { title: '방문 전 화장', text: '화장한 채로 방문하셔도 됩니다. 세안실에 세안제와 수건이 있습니다.' },
    { title: '복용 중인 약', text: '피부 치료와 함께 쓸 수 없는 약이 있습니다. 약 이름을 모르시면 약 봉투를 사진으로 찍어 오세요.' },
    { title: '예약 시간에 늦을 때', text: '10분 이상 늦으면 다음 진료에 영향을 줄 수 있습니다. 병원으로 전화하시면 가까운 시간으로 예약을 조정해 드립니다.' },
  ],
  location: {
    address: '○○시 ○○구 맑은길 24, 2층',
    map: wide('map'),
    mapUrl: '',
    x: 58,
    y: 44,
    image: wide('door'),
    guides: [
      { title: '지하철', text: '○○역 3번 출구에서 큰길을 따라 도보 약 5분 거리의 흰색 건물입니다.' },
      { title: '주차', text: '건물 뒤에 최대 3대까지 주차할 수 있습니다. 만차 시 길 건너 공영 주차장을 이용하세요.' },
      { title: '휠체어와 유아차', text: '건물 뒤편 입구에는 문턱이 없습니다. 엘리베이터로 2층까지 올라오실 수 있습니다.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '', businessNumber: '', licenseNumber: '' },
}

/** 일하는 요일과 시각. 하루를 빼먹으면 쉬는 날이다. 점심시간과 병원이 쉬는 날은 위의 hours 에서 저절로 뺀다. */
const week = (days: Record<number, [from: number, to: number]>): DoctorInput['week'] =>
  Array.from({ length: 7 }, (_, index) => ({ open: index in days, opensAt: days[index]?.[0] ?? at(10), closesAt: days[index]?.[1] ?? at(19) }))

export const doctors: (DoctorInput & { slug: string })[] = [
  {
    slug: 'seo',
    name: '의료진 A',
    role: '',
    line: '',
    intro: '',
    photo: null,
    career: [],
    treatmentIds: ['consult', 'barrier', 'redness', 'lifting'],
    week: week({ 1: [at(10), at(19)], 2: [at(10), at(19)], 4: [at(10), at(20, 30)], 5: [at(10), at(19)] }),
    active: true,
  },
  {
    slug: 'min',
    name: '의료진 B',
    role: '',
    line: '',
    intro: '',
    photo: null,
    career: [],
    treatmentIds: ['consult', 'pigment', 'texture', 'lifting'],
    week: week({ 1: [at(14), at(19)], 3: [at(10), at(19)], 4: [at(14), at(20, 30)], 5: [at(10), at(19)], 6: [at(9, 30), at(14, 30)] }),
    active: true,
  },
  {
    slug: 'han',
    name: '의료진 C',
    role: '',
    line: '',
    intro: '',
    photo: null,
    career: [],
    treatmentIds: ['consult', 'barrier', 'redness', 'pigment', 'texture'],
    week: week({ 2: [at(10), at(19)], 3: [at(10), at(19)], 4: [at(10), at(17)], 6: [at(9, 30), at(14, 30)] }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'first', label: '방문 여부', kind: 'choice', options: ['첫 방문', '재방문'], required: true },
  { id: 'medicine', label: '복용 중인 약 또는 알레르기', kind: 'text', options: [], required: false },
]
