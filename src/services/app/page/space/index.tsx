'use client'

import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, Picture } from '@/services/app/_components'
import { useClinic } from '@/services/app/state/clinic'

export default function Space() {
  const clinic = useClinic((state) => ({ view: state.view.suspend() }))
  if (!clinic.view.data) return null
  const { title, image, mobileImage, scenes } = clinic.view.data.clinic.space
  return (
    <div className="pb-24 md:pb-36">
      <div className={cn(container, 'pt-8 pb-7 md:pt-16 md:pb-12')}><h1 className={pageTitle}>{title}</h1></div>
      <Picture image={image} mobileImage={mobileImage} alt="" eager className="aspect-[2/3] w-full md:aspect-[3/2] md:max-h-[88svh]" />
      <ul className={cn(container, 'mt-14 grid gap-x-10 gap-y-14 md:mt-28 md:grid-cols-12 md:gap-y-28')}>
        {scenes.map(({ name, text, image: photo }, index) => {
          const tall = photo.height > photo.width
          const place = tall ? 'md:col-span-5' : index % 3 === 1 ? 'md:col-span-7 md:col-start-6' : index % 3 === 2 ? 'md:col-span-6' : 'md:col-span-8'
          return (
            <li key={name} className={place}>
              <Photo image={photo} alt={name} sizes="(min-width: 768px) 60vw, 100vw" className={cn('-mx-5 w-[calc(100%+2.5rem)] max-w-none md:mx-0 md:w-full', tall ? 'aspect-[2/3]' : 'aspect-[3/2]')} />
              <h2 className="mt-4 text-title-lg font-normal">{name}</h2>
              <p className="mt-1 max-w-md text-body text-pretty text-soft-foreground">{text}</p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
