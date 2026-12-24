import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import Reserve from '../../../src/services/app/page/reserve'

const meta = {
  id: 'app-reserve',
  title: '사용자/예약',
  component: Reserve,
  parameters: { nextjs: { navigation: { pathname: '/reserve' } } },
} satisfies Meta<typeof Reserve>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '진료 고르기' }
export const Time: Story = {
  name: '의사와 시각 고르기',
  parameters: { nextjs: { navigation: { pathname: '/reserve', query: { treatment: 'consult' } } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [first] = await canvas.findAllByRole('button', { name: /월 .*일.*가능/ })
    await expect(first).toBeEnabled()
  },
}
export const Picking: Story = {
  name: '진료 누르기',
  play: async ({ canvasElement }) => {
    await userEvent.click(await within(canvasElement).findByRole('button', { name: /첫 상담/ }))
  },
}
