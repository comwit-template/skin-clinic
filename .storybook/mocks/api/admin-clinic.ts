import { fn } from 'storybook/test'
import type { AdminClinicAPI } from '../../../src/services/admin/api/clinic'
import { data } from './admin-data'

export const adminClinic = {
  find: fn<AdminClinicAPI['find']>(async () => structuredClone(data.clinic)),
  save: fn<AdminClinicAPI['save']>(async (content) => {
    data.clinic = structuredClone(content)
  }),
} satisfies AdminClinicAPI
