import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import type { DoctorInput } from '@/lib/clinic'
import { adminDoctor } from '@/services/admin/api/doctor'
import { toastError } from '../../reason'
import { doctor } from '../model'
import type { AdminDoctorActions } from '../types'

export const manageActions = action<AdminDoctorActions>(({ state }) => {
  class ManageActions {
    private model = state(doctor)

    async save(id: string | null, input: DoctorInput) {
      if (this.model.busy) return false
      this.model.busy = true
      try {
        await adminDoctor.save(id, input)
        await this.model.doctors.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
        return true
      } catch (error) {
        toastError(error)
        return false
      } finally {
        this.model.busy = false
      }
    }

    async reorder(ids: string[]) {
      try {
        await adminDoctor.reorder(ids)
      } catch (error) {
        toastError(error)
      }
      await this.model.doctors.refetch()
    }
  }
  return new ManageActions()
})
