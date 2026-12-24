'use client'

import { Chip } from '@/lib/components/ui/chip'
import type { Clinic } from '@/lib/clinic'
import { AdminSection, ImageField, NumberInput, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)
const lines = (value: string) => value.split('\n')

/** 고민과 진료. 첫 화면의 고민 고르기, 진료 안내, 예약이 모두 이 목록을 쓴다. */
export function CareSection({ clinic, onChange }: { clinic: Clinic; onChange(change: Partial<Clinic>): void }) {
  const { treatments, concerns, fees, hero } = clinic
  return (
    <>
      <AdminSection title="진료" description="걸리는 시간만큼 예약표를 비워요. 효과를 약속하는 말, 후기, 할인은 의료법에 걸려요.">
        <RowsEditor
          rows={treatments}
          noun="진료"
          blank={() => ({ id: newId(), name: '', summary: '', minutes: 30, image: treatments[0]?.image ?? hero.image, when: '', steps: [''], caution: '' })}
          onChange={(rows) => {
            const ids = new Set(rows.map(({ id }) => id))
            onChange({ treatments: rows, concerns: concerns.map((concern) => ({ ...concern, treatmentIds: concern.treatmentIds.filter((id) => ids.has(id)) })) })
          }}
        >
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <NumberInput label="걸리는 시간" unit="분" value={row.minutes} onChange={(minutes) => change({ minutes })} />
              <div className="sm:col-span-2"><TextInput label="한 줄 설명" value={row.summary} onChange={(summary) => change({ summary })} /></div>
              <TextInput label="어떤 때" multiline value={row.when} onChange={(when) => change({ when })} />
              <TextInput label="순서" multiline helperText="한 줄에 하나씩 적어 주세요." value={row.steps.join('\n')} onChange={(value) => change({ steps: lines(value) })} />
              <div className="sm:col-span-2"><TextInput label="부작용과 주의할 점" multiline value={row.caution} onChange={(caution) => change({ caution })} /></div>
              <ImageField label="사진 (세로 4:5)" image={row.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="고민 고르기" description="고민마다 상담할 진료를 골라요. 고른 차례대로 보여요.">
        <RowsEditor rows={concerns} noun="고민" blank={() => ({ id: newId(), name: '', line: '', image: concerns[0]?.image ?? hero.image, mobileImage: concerns[0]?.mobileImage ?? hero.mobileImage, treatmentIds: [] })} onChange={(rows) => onChange({ concerns: rows })}>
          {(row, change) => (
            <>
              <TextInput label="고민" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="설명" value={row.line} onChange={(line) => change({ line })} />
              <div role="group" aria-label="상담할 진료" className="flex flex-wrap gap-2 sm:col-span-2">
                {treatments.map(({ id, name }) => {
                  const order = row.treatmentIds.indexOf(id)
                  return (
                    <Chip key={id} variant="outline" selected={order >= 0} aria-pressed={order >= 0} onClick={() => change({ treatmentIds: order >= 0 ? row.treatmentIds.filter((other) => other !== id) : [...row.treatmentIds, id] })} className="h-10 px-4">
                      {order >= 0 ? `${order + 1}. ` : ''}{name || '이름 없음'}
                    </Chip>
                  )
                })}
              </div>
              <ImageField label="넓은 화면 사진 (가로 3:2)" image={row.image} onChange={(image) => image && change({ image })} />
              <ImageField label="휴대폰 사진 (세로 4:5)" image={row.mobileImage} onChange={(mobileImage) => mobileImage && change({ mobileImage })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="비급여 진료비용">
        <RowsEditor rows={fees} noun="항목" blank={() => ({ name: '', price: '' })} onChange={(rows) => onChange({ fees: rows })}>
          {(row, change) => (
            <>
              <TextInput label="항목" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="비용" value={row.price} placeholder="50,000원" onChange={(price) => change({ price })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>
    </>
  )
}
