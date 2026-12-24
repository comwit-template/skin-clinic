import { sampleData } from '@/lib/sample-clinic'

/** 예약 규칙 테스트가 쓰는 병원. 견본을 우리 병원으로 바꿔도 규칙 테스트는 그대로 돈다. */
const at = (hour: number) => hour * 60
const treatment = (id: string, minutes: number) => ({ ...sampleData.clinic.treatments[0], id, name: id, minutes })
const doctor = (slug: string, name: string, from: number, to: number, treatmentIds: string[]): (typeof sampleData.doctors)[number] => ({
  ...sampleData.doctors[0],
  slug,
  name,
  treatmentIds,
  week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(from), closesAt: at(to) })),
  active: true,
})
/** 날마다 9시부터 18시까지, 점심 13–14시. 가는 종일, 나는 오후만 본다. 긴 진료는 가만 맡는다. */
export const clinicFixture: typeof sampleData = {
  clinic: {
    ...sampleData.clinic,
    treatments: [treatment('짧은 진료', 20), treatment('긴 진료', 60)],
    concerns: [{ ...sampleData.clinic.concerns[0], treatmentIds: ['짧은 진료'] }],
    hours: {
      week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(9), closesAt: at(18), lunch: true })),
      lunch: { from: at(13), to: at(14) },
      closures: [],
    },
    booking: { step: 30, buffer: 10, lead: 60, months: 2 },
  },
  doctors: [doctor('ga', '가선생', 9, 18, ['짧은 진료', '긴 진료']), doctor('na', '나선생', 14, 18, ['짧은 진료'])],
  questions: [
    { id: 'first', label: '처음이세요?', kind: 'choice', options: ['네', '아니요'], required: true },
    { id: 'medicine', label: '드시는 약', kind: 'text', options: [], required: false },
  ],
}
