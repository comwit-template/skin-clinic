import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminClinic from '../../../src/services/admin/page/clinic'

const meta = {
  id: 'admin-clinic',
  title: '어드민/병원 정보',
  component: AdminClinic,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.clinic } } },
} satisfies Meta<typeof AdminClinic>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
