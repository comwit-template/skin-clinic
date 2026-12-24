import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { adminClinic, type ClinicContent } from '@/services/admin/api/clinic'
import { toastError } from '../../reason'
import { clinic } from '../model'
import type { AdminClinicActions } from '../types'

export const saveActions = action<AdminClinicActions>(({ state }) => {
  class SaveActions {
    private model = state(clinic)

    async save(content: ClinicContent) {
      if (this.model.busy) return
      this.model.busy = true
      try {
        await adminClinic.save(content)
        await this.model.content.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
      } catch (error) {
        toastError(error)
      } finally {
        this.model.busy = false
      }
    }
  }
  return new SaveActions()
})
