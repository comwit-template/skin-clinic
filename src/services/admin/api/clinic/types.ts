import type { QuestionInput, Clinic } from '@/lib/clinic'

/** 새로 더한 질문은 id 가 null 이다. */
export type EditedQuestion = QuestionInput & { id: string | null }
export type ClinicContent = { clinic: Clinic; questions: EditedQuestion[] }

export interface AdminClinicAPI {
  find: () => Promise<ClinicContent>
  save: (content: ClinicContent) => Promise<void>
}
