import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Doctors from '../../../src/services/app/page/doctors'

const meta = {
  id: 'app-doctors',
  title: '사용자/의료진',
  component: Doctors,
  parameters: { nextjs: { navigation: { pathname: '/doctors' } } },
} satisfies Meta<typeof Doctors>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
