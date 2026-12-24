'use client'

import { useState } from 'react'
import { clock, minuteOf, WEEKDAYS } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { TimePicker } from '@/lib/components/ui/time-picker'
import { doctorSchema, type DoctorInput } from '@/lib/clinic'
import { fieldErrors } from '@/lib/form-errors'
import { ImageField, TextInput } from '@/services/admin/_components'
import { useAdminClinic } from '@/services/admin/state/clinic'
import { useAdminDoctor } from '@/services/admin/state/doctor'

const lines = (value: string) => value.split('\n')
const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)

export function DoctorForm({ id, initial, onClose }: { id: string | null; initial: DoctorInput; onClose(): void }) {
  const admin = useAdminDoctor((state) => ({ busy: state.busy, actions: state.actions }))
  const clinic = useAdminClinic((state) => ({ content: state.content.load() }))
  const treatments = clinic.content.data?.clinic.treatments ?? []
  const [doctor, setDoctor] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (change: Partial<DoctorInput>) => {
    setErrors({})
    setDoctor((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!doctor.photo.url) return setErrors({ photo: '사진을 골라 주세요.' })
    // 병원 정보에서 지운 진료는 저장할 때 함께 뺀다.
    const known = treatments.length ? doctor.treatmentIds.filter((item) => treatments.some((treatment) => treatment.id === item)) : doctor.treatmentIds
    const value = { ...doctor, career: filled(doctor.career), treatmentIds: known }
    const found = fieldErrors(doctorSchema, value)
    setErrors(found ?? {})
    if (!found && (await admin.actions.save(id, value))) onClose()
  }
  const problem = Object.values(errors)[0]

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
        <ImageField label="사진 (세로 2:3)" image={doctor.photo.url ? doctor.photo : null} onChange={(photo) => photo && set({ photo })} error={errors.photo} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="이름" value={doctor.name} onChange={(name) => set({ name })} error={errors.name} />
          <TextInput label="직함" value={doctor.role} onChange={(role) => set({ role })} error={errors.role} />
          <div className="sm:col-span-2"><TextInput label="한 줄 소개" value={doctor.line} onChange={(line) => set({ line })} error={errors.line} /></div>
          <div className="sm:col-span-2"><TextInput label="소개" multiline value={doctor.intro} onChange={(intro) => set({ intro })} error={errors.intro} /></div>
          <div className="sm:col-span-2"><TextInput label="자격과 약력" multiline helperText="한 줄에 하나씩. 전문의 표시는 자격이 있을 때만 적어 주세요." value={doctor.career.join('\n')} onChange={(value) => set({ career: lines(value) })} error={errors.career} /></div>
        </div>
        <div role="group" aria-label="맡는 진료" className="space-y-2.5">
          <p className="text-label font-semibold">맡는 진료</p>
          <div className="flex flex-wrap gap-2">
            {treatments.map((treatment) => {
              const on = doctor.treatmentIds.includes(treatment.id)
              return (
                <Chip key={treatment.id} variant="outline" selected={on} aria-pressed={on} onClick={() => set({ treatmentIds: on ? doctor.treatmentIds.filter((item) => item !== treatment.id) : [...doctor.treatmentIds, treatment.id] })} className="h-10 px-4">
                  {treatment.name}
                </Chip>
              )
            })}
          </div>
          {errors.treatmentIds ? <p role="alert" className="text-caption text-destructive">{errors.treatmentIds}</p> : null}
        </div>
        <fieldset>
          <legend className="text-label font-semibold">일하는 시간</legend>
          <p className="mt-1 text-body-sm text-muted-foreground">점심시간과 병원이 쉬는 날은 저절로 빠져요. 하루만 쉴 때는 시간 막기에서 정해 주세요.</p>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {[1, 2, 3, 4, 5, 6, 0].map((day) => {
              const hour = doctor.week[day]
              const change = (next: Partial<typeof hour>) => set({ week: doctor.week.map((other, index) => (index === day ? { ...other, ...next } : other)) })
              return (
                <li key={day} className="grid min-h-15 grid-cols-[5.5rem_1fr] items-center gap-3 py-2">
                  <Label className="flex h-11 items-center gap-2.5 text-body"><Checkbox checked={hour.open} onCheckedChange={(open) => change({ open: open === true })} /> {WEEKDAYS[day]}</Label>
                  {hour.open ? (
                    <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                      <TimePicker value={clock(hour.opensAt)} onChange={(value) => change({ opensAt: minuteOf(value) })} className="h-11 bg-card" />
                      <span aria-hidden="true">–</span>
                      <TimePicker value={clock(hour.closesAt)} onChange={(value) => change({ closesAt: minuteOf(value) })} className="h-11 bg-card" />
                    </span>
                  ) : (
                    <span className="text-label text-muted-foreground">쉬는 날</span>
                  )}
                </li>
              )
            })}
          </ul>
          {errors.week ? <p role="alert" className="mt-2 text-caption text-destructive">{errors.week}</p> : null}
        </fieldset>
        <Label className="flex min-h-11 items-center justify-between gap-3 text-body font-medium">
          사이트에 보이고 예약 받기
          <Switch checked={doctor.active} onCheckedChange={(active) => set({ active })} />
        </Label>
      </div>
      <div className="border-t border-border px-6 py-4">
        {problem ? <p role="alert" className="mb-3 text-label text-destructive">{problem}</p> : null}
        <div className="flex gap-3">
          <Button type="submit" disabled={admin.busy} className="h-12 flex-1">{admin.busy ? '저장하는 중…' : '저장'}</Button>
          <Button type="button" variant="outline" className="h-12 bg-card px-6" onClick={onClose}>닫기</Button>
        </div>
      </div>
    </form>
  )
}
