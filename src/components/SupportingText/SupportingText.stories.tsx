import type { Meta, StoryObj } from '@storybook/react-vite'
import { Info } from 'lucide-react'
import { SupportingText } from './SupportingText'

const meta = {
  title: 'Components/Supporting Text',
  component: SupportingText,
  tags: ['autodocs'],
  args: {
    children: 'Supporting text',
    tone: 'neutral',
  },
  argTypes: {
    icon: { control: false },
  },
} satisfies Meta<typeof SupportingText>

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}

export const ErrorMessage: Story = {
  args: { tone: 'error', children: 'This field is required' },
}

export const Disabled: Story = {
  args: { tone: 'disabled' },
}

export const WithIcon: Story = {
  args: { icon: <Info />, children: 'Helper text with an icon' },
}
