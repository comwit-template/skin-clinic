import type { Doctor } from '@/lib/clinic'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { Photo } from './photo'

export function hasPhotoSlot(doctor: Doctor) {
  return sampleSite || !!doctor.photo
}

export function DoctorPhoto({ doctor, sizes, className, eager, alt = `${doctor.name} ${doctor.role}` }: {
  doctor: Doctor
  sizes: string
  className: string
  eager?: boolean
  alt?: string
}) {
  if (doctor.photo) {
    return <Photo image={doctor.photo} alt={alt} sizes={sizes} eager={eager} className={className} />
  }
  if (!sampleSite) return null
  return (
    <span
      aria-hidden="true"
      className={cn(
        'block border border-border bg-secondary/50',
        'bg-[linear-gradient(to_top_right,transparent_calc(50%-1px),var(--border)_50%,transparent_calc(50%+1px))]',
        className,
      )}
    />
  )
}
