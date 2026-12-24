'use client'

import { Button } from '@/lib/components/ui/button'
import type { Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { pageTitle, Photo } from '@/services/app/_components'
import type { Draft } from './use-draft'

/** 진료를 누르면 바로 시각으로 간다. 진료 이름 아래에 어떤 고민인지 적어 어려운 말을 몰라도 고른다. */
export function TreatmentStep({ clinic, draft }: { clinic: Clinic; draft: Draft }) {
  return (
    <>
      <h1 className={pageTitle}>어떤 진료를 볼까요?</h1>
      <ul className="mt-6 border-t border-border md:mt-9">
        {clinic.treatments.map((treatment) => {
          const concerns = clinic.concerns.filter(({ treatmentIds }) => treatmentIds[0] === treatment.id).map(({ name }) => name)
          return (
            <li key={treatment.id} className="border-b border-border">
              <Button
                type="button"
                variant="plain"
                size="none"
                aria-pressed={draft.treatment?.id === treatment.id}
                onClick={() => draft.go({ treatment: treatment.id, at: null, step: 'time' }, 'push')}
                className="group flex w-full items-center gap-4 py-3.5 text-left whitespace-normal transition-colors hover:bg-primary-surface/60 md:gap-7 md:py-4"
              >
                <Photo image={treatment.image} alt="" sizes="96px" className="aspect-[4/5] w-16 shrink-0 md:w-20" />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2.5">
                    <span className="text-title-md font-medium">{treatment.name}</span>
                    {concerns.length ? <span className="text-label font-normal text-muted-foreground">{concerns.join(', ')}</span> : null}
                  </span>
                  <span className="mt-1 block text-label font-normal text-pretty text-soft-foreground">{treatment.summary}</span>
                </span>
                <span className={cn('shrink-0 text-label font-normal text-muted-foreground tabular-nums md:pr-4')}>{treatment.minutes}분</span>
              </Button>
            </li>
          )
        })}
      </ul>
      <p className="mt-4 text-label text-muted-foreground">고르기 어려우면 첫 상담을 골라 주세요. 만나서 함께 정해요.</p>
    </>
  )
}
