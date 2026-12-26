'use client'

import { sampleSite } from '@/lib/site-mode'
import { formatPhone } from '@/lib/booking'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Input } from '@/lib/components/ui/input'
import { Label } from '@/lib/components/ui/label'
import { TextField } from '@/lib/components/ui/text-field'
import { Textarea } from '@/lib/components/ui/textarea'
import type { Question } from '@/lib/clinic'
import { pageTitle } from '@/services/app/_components'

export type Person = { name: string; phone: string; memo: string; answers: Record<string, string>; agreed: boolean; sensitiveAgreed: boolean }
export type PersonErrors = { name?: string; phone?: string; answers?: string; agreed?: string; sensitiveAgreed?: string }
export const emptyPerson: Person = { name: '', phone: '', memo: '', answers: {}, agreed: false, sensitiveAgreed: false }

export function PersonStep({ person, questions, errors, onChange }: { person: Person; questions: Question[]; errors: PersonErrors; onChange(change: Partial<Person>): void }) {
  const answer = (id: string, value: string) => onChange({ answers: { ...person.answers, [id]: value } })
  return (
    <>
      <h1 className={pageTitle}>예약자 정보</h1>
      {sampleSite ? (
        <p className="mt-4 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">
          입력한 내용은 이 브라우저에만 저장하며 병원에 전송하지 않습니다. 실제 개인정보나 건강 정보는 입력하지 마세요.
        </p>
      ) : null}
      <div className="mt-8 max-w-xl space-y-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div id="person-name">
            <TextField label="이름" required error={errors.name}>
              <Input value={person.name} maxLength={20} autoComplete={sampleSite ? 'off' : 'name'} onChange={(event) => onChange({ name: event.target.value })} className="h-13 bg-card text-body" />
            </TextField>
          </div>
          <div id="person-phone">
            <TextField label="전화번호" required error={errors.phone}>
              <Input type="tel" inputMode="tel" autoComplete={sampleSite ? 'off' : 'tel'} placeholder="010-0000-0000" value={person.phone} onChange={(event) => onChange({ phone: formatPhone(event.target.value) })} className="h-13 bg-card text-body tabular-nums" />
            </TextField>
          </div>
        </div>
        <div id="person-answers" className="space-y-7">
          {questions.map((question) =>
            question.kind === 'choice' ? (
              <div key={question.id} role="radiogroup" aria-label={question.label}>
                <p className="text-label font-semibold">{question.label}{question.required ? <span aria-hidden="true" className="text-destructive"> *</span> : null}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {question.options.map((option) => {
                    const on = person.answers[question.id] === option
                    return (
                      <Chip key={option} variant={on ? 'solid' : 'outline'} role="radio" aria-checked={on} onClick={() => answer(question.id, on && !question.required ? '' : option)} className="h-12 bg-card px-4 text-body data-[on=true]:bg-foreground" data-on={on}>
                        {option}
                      </Chip>
                    )
                  })}
                </div>
              </div>
            ) : (
              <TextField key={question.id} label={question.label} required={question.required}>
                <Input value={person.answers[question.id] ?? ''} maxLength={200} onChange={(event) => answer(question.id, event.target.value)} className="h-13 bg-card text-body" />
              </TextField>
            ),
          )}
          {errors.answers ? <p role="alert" className="text-label text-destructive">{errors.answers}</p> : null}
        </div>
        <TextField label="상담 요청 사항" helperText="선택 사항입니다. 증상이 시작된 시기와 부위를 적어 주세요.">
          <Textarea value={person.memo} maxLength={300} onChange={(event) => onChange({ memo: event.target.value })} className="min-h-24 bg-card text-body" />
        </TextField>
        <div className="space-y-5 border-t border-border pt-6">
          <Agree id="agreed" on={person.agreed} error={errors.agreed} onChange={(agreed) => onChange({ agreed })}
            title={sampleSite ? '이름과 전화번호의 브라우저 저장에 동의합니다' : '개인정보 수집 및 이용에 동의합니다'}
            text={sampleSite ? '예약번호와 전화번호로 이 브라우저에서 저장 내역을 조회할 수 있습니다.' : '예약 확인과 안내에 이름과 전화번호를 사용하며 진료를 마친 뒤 1년이 지나면 삭제합니다. 동의하지 않으면 온라인으로 신청할 수 없습니다.'}
          />
          <Agree id="sensitiveAgreed" on={person.sensitiveAgreed} error={errors.sensitiveAgreed} onChange={(sensitiveAgreed) => onChange({ sensitiveAgreed })}
            title={sampleSite ? '건강 정보의 브라우저 저장에 동의합니다' : '건강 정보 수집 및 이용에 동의합니다'}
            text={sampleSite ? '선택한 진료와 입력한 답변, 상담 요청 사항을 이 브라우저에 함께 저장합니다.' : '선택한 진료, 복용약, 알레르기와 증상 정보는 진료 준비에만 사용하며 진료를 마친 뒤 1년이 지나면 삭제합니다. 동의하지 않으면 전화로 예약해 주세요.'}
          />
        </div>
      </div>
    </>
  )
}

function Agree({ id, on, title, text, error, onChange }: { id: string; on: boolean; title: string; text: string; error?: string; onChange(on: boolean): void }) {
  return (
    <div id={`person-${id}`}>
      <Label className="flex min-h-11 items-center gap-3 text-body font-medium">
        <Checkbox checked={on} onCheckedChange={(next) => onChange(next === true)} className="size-5" />
        {title}
      </Label>
      <p className="pl-8 text-label text-pretty text-muted-foreground">{text}</p>
      {error ? <p role="alert" className="mt-1.5 pl-8 text-label text-destructive">{error}</p> : null}
    </div>
  )
}
