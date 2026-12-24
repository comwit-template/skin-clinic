import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Treatments from '../../../src/services/app/page/treatments'

const meta = {
  id: 'app-treatments',
  title: '사용자/진료 안내',
  component: Treatments,
  parameters: { nextjs: { navigation: { pathname: '/treatments' } } },
} satisfies Meta<typeof Treatments>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
