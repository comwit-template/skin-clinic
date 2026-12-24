import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Space from '../../../src/services/app/page/space'

const meta = {
  id: 'app-space',
  title: '사용자/공간',
  component: Space,
  parameters: { nextjs: { navigation: { pathname: '/space' } } },
} satisfies Meta<typeof Space>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
