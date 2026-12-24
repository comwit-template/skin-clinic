import { action } from '@comwit/state'
import { clinic } from '../model'
import type { ClinicActions } from '../types'

export const loadActions = action<ClinicActions>(({ state }) => {
  class LoadActions {
    private model = state(clinic)
    async refresh() {
      await this.model.view.refetch()
    }
  }
  return new LoadActions()
})
