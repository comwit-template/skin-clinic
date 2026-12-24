import 'server-only'
import { eq } from 'drizzle-orm'
import type { Clinic } from '@/lib/clinic'
import { getDb } from '@/server/db'
import { siteSettings } from '@/server/db/schema'
import { uuid } from './id'

const SLUG = 'clinic'

/** 저장된 병원 정보 JSON. 아직 없으면 null. */
export async function find(): Promise<string | null> {
  const db = await getDb()
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.slug, SLUG))
  return row?.content ?? null
}

export async function save(clinic: Clinic): Promise<void> {
  const db = await getDb()
  const now = new Date()
  const content = JSON.stringify(clinic)
  await db
    .insert(siteSettings)
    .values({ id: uuid(), slug: SLUG, content, createdAt: now, updatedAt: now })
    .onConflictDoUpdate({ target: siteSettings.slug, set: { content, updatedAt: now } })
}
