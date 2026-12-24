import { fn } from 'storybook/test'
import type { AdminDoctorAPI } from '../../../src/services/admin/api/doctor'
import { data } from './admin-data'

export const adminDoctor = {
  findAll: fn<AdminDoctorAPI['findAll']>(async () => structuredClone(data.doctors)),
  save: fn<AdminDoctorAPI['save']>(async (id, doctor) => {
    if (id) data.doctors = data.doctors.map((item) => (item.id === id ? { ...doctor, id } : item))
    else data.doctors.push({ ...doctor, id: `doctor-${data.doctors.length}` })
  }),
  reorder: fn<AdminDoctorAPI['reorder']>(async (ids) => {
    data.doctors.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  }),
} satisfies AdminDoctorAPI
