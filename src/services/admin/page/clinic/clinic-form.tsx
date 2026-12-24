'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { clinicSchema, questionsSchema, type Clinic } from '@/lib/clinic'
import { AdminSection, ImageField, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import type { ClinicContent, EditedQuestion } from '@/services/admin/state/clinic'
import { CareSection } from './care-section'
import { BookingSection, HoursSection } from './hours-section'
import { MapPicker } from './map-picker'

/** 어느 묶음이 잘못됐는지 사람이 읽는 이름으로 알려 준다. */
const PLACES: Record<string, string> = {
  name: '첫 화면', koreanName: '첫 화면', hero: '첫 화면', treatments: '진료', concerns: '고민 고르기', fees: '비급여 진료비용', space: '공간',
  hours: '진료 시간과 쉬는 날', booking: '예약 받기', guides: '오시기 전에', location: '오시는 길', contact: '연락처',
}
const KINDS = { choice: '고르기', text: '적기' } as const
const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)

export function ClinicForm({ initial, busy, onSave }: { initial: ClinicContent; busy: boolean; onSave(content: ClinicContent): Promise<void> }) {
  const [clinic, setClinic] = useState(initial.clinic)
  const [questions, setQuestions] = useState<EditedQuestion[]>(initial.questions)
  const [error, setError] = useState<string | null>(null)
  const put = (change: Partial<Clinic>) => {
    setError(null)
    setClinic((now) => ({ ...now, ...change }))
  }
  /** 묶음 하나의 일부만 바꾼다. */
  const set = <K extends 'hero' | 'space' | 'hours' | 'booking' | 'location' | 'contact'>(key: K, change: Partial<Clinic[K]>) => {
    setError(null)
    setClinic((now) => ({ ...now, [key]: { ...now[key], ...change } }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const parsed = clinicSchema.safeParse({ ...clinic, treatments: clinic.treatments.map((item) => ({ ...item, steps: filled(item.steps) })) })
    if (!parsed.success) {
      const [issue] = parsed.error.issues
      return setError(`${PLACES[String(issue.path[0])] ?? ''}: ${issue.message}`)
    }
    const asked = questionsSchema.safeParse(questions.map((question) => ({ ...question, options: question.kind === 'choice' ? filled(question.options) : [] })))
    if (!asked.success) return setError(`예약할 때 묻는 것: ${asked.error.issues[0].message}`)
    setError(null)
    await onSave({ clinic: parsed.data, questions: asked.data })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <AdminSection title="첫 화면">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="영어 이름" value={clinic.name} helperText="사진 앞을 지나는 큰 글자예요. 여섯 글자 안팎이 어울려요." onChange={(name) => put({ name })} />
          <TextInput label="한글 이름" value={clinic.koreanName} onChange={(koreanName) => put({ koreanName })} />
          <TextInput label="첫 화면 글" multiline value={clinic.hero.title} onChange={(title) => set('hero', { title })} helperText="두 줄까지가 보기 좋아요." />
          <TextInput label="작은 글" multiline value={clinic.hero.text} onChange={(text) => set('hero', { text })} />
          <ImageField label="넓은 화면 사진 (세로 2:3)" image={clinic.hero.image} onChange={(image) => image && set('hero', { image })} />
          <ImageField label="휴대폰 사진 (세로 2:3)" image={clinic.hero.mobileImage} onChange={(mobileImage) => mobileImage && set('hero', { mobileImage })} />
        </div>
      </AdminSection>

      <HoursSection hours={clinic.hours} onChange={(change) => set('hours', change)} />
      <BookingSection booking={clinic.booking} onChange={(change) => set('booking', change)} />
      <CareSection clinic={clinic} onChange={put} />

      <AdminSection title="예약할 때 묻는 것" description="이름과 전화번호, 하고 싶은 말은 늘 물어요.">
        <RowsEditor rows={questions} noun="질문" blank={() => ({ id: null, label: '', kind: 'choice' as const, options: ['', ''], required: false })} onChange={setQuestions}>
          {(question, change) => (
            <>
              <TextInput label="질문" value={question.label} onChange={(label) => change({ label })} />
              <PickChips label="답하는 방법" options={Object.values(KINDS)} value={KINDS[question.kind]} onChange={(label) => change({ kind: label === KINDS.choice ? 'choice' : 'text' })} />
              {question.kind === 'choice' ? <TextInput label="고를 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={question.options.join('\n')} onChange={(value) => change({ options: value.split('\n') })} /> : null}
              <Label className="flex min-h-11 items-center gap-2.5 self-end text-label"><Checkbox checked={question.required} onCheckedChange={(required) => change({ required: required === true })} /> 꼭 답해야 해요</Label>
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="공간">
        <TextInput label="제목" value={clinic.space.title} onChange={(title) => set('space', { title })} />
        <div className="flex flex-wrap gap-8">
          <ImageField label="넓은 화면 사진 (가로 3:2)" image={clinic.space.image} onChange={(image) => image && set('space', { image })} />
          <ImageField label="휴대폰 사진 (세로 2:3)" image={clinic.space.mobileImage} onChange={(mobileImage) => mobileImage && set('space', { mobileImage })} />
        </div>
        <RowsEditor rows={clinic.space.scenes} noun="사진" blank={() => ({ name: '', text: '', image: clinic.space.image })} onChange={(scenes) => set('space', { scenes })}>
          {(scene, change) => (
            <>
              <TextInput label="이름" value={scene.name} onChange={(name) => change({ name })} />
              <TextInput label="글" value={scene.text} onChange={(text) => change({ text })} />
              <ImageField label="사진 (가로 3:2 또는 세로 2:3)" image={scene.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="오시기 전에">
        <Guides rows={clinic.guides} noun="안내" onChange={(guides) => put({ guides })} />
      </AdminSection>

      <AdminSection title="오시는 길">
        <TextInput label="주소" value={clinic.location.address} onChange={(address) => set('location', { address })} />
        <TextInput label="지도 주소" value={clinic.location.mapUrl} placeholder="https://" helperText="네이버나 카카오 지도의 공유 주소를 넣으면 지도 단추가 생겨요." onChange={(mapUrl) => set('location', { mapUrl })} />
        <div className="flex flex-wrap gap-8">
          <ImageField label="약도 (가로 3:2)" image={clinic.location.map} onChange={(map) => map && set('location', { map })} />
          <ImageField label="입구 사진 (가로 3:2)" image={clinic.location.image} onChange={(image) => image && set('location', { image })} />
        </div>
        <MapPicker location={clinic.location} onMove={(spot) => set('location', spot)} />
        <Guides rows={clinic.location.guides} noun="오는 방법" onChange={(guides) => set('location', { guides })} />
      </AdminSection>

      <AdminSection title="연락처와 병원 정보">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="전화" value={clinic.contact.phone} onChange={(phone) => set('contact', { phone })} />
          <TextInput label="이메일" value={clinic.contact.email} onChange={(email) => set('contact', { email })} />
          <TextInput label="대표" value={clinic.contact.owner} onChange={(owner) => set('contact', { owner })} />
          <TextInput label="사업자등록번호" value={clinic.contact.businessNumber} onChange={(businessNumber) => set('contact', { businessNumber })} />
          <TextInput label="의료기관 개설신고번호" value={clinic.contact.licenseNumber} onChange={(licenseNumber) => set('contact', { licenseNumber })} />
        </div>
      </AdminSection>

      <div className="sticky bottom-0 z-sticky -mx-5 border-t border-border bg-background px-5 py-4 sm:-mx-8 sm:px-8">
        {error ? <p role="alert" className="mb-3 text-label text-destructive">{error}</p> : null}
        <Button type="submit" disabled={busy} className="h-12 w-full sm:w-48">{busy ? '저장하는 중…' : '저장'}</Button>
      </div>
    </form>
  )
}

function Guides({ rows, noun, onChange }: { rows: Clinic['guides']; noun: string; onChange(rows: Clinic['guides']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ title: '', text: '' })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="제목" value={row.title} onChange={(title) => change({ title })} />
          <TextInput label="내용" multiline value={row.text} onChange={(text) => change({ text })} />
        </>
      )}
    </RowsEditor>
  )
}
