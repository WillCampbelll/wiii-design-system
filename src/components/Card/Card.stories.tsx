import type { Meta, StoryObj } from '@storybook/react-vite'
import { Globe } from 'lucide-react'
import { fn } from 'storybook/test'
import { Button } from '../Button/Button'
import { Card } from './Card'

// Example content, standing in for whatever goes in the Content slot.
// The content brings its own padding, just like in Figma.
function ExampleContent({ title = 'Card title' }: { title?: string }) {
  return (
    <div style={{ padding: 'var(--wiii-space-vertical-xxl) var(--wiii-space-horizontal-xxl)' }}>
      <Globe size={20} strokeWidth={1.5} aria-hidden="true" />
      <h3 style={{ margin: 'var(--wiii-space-vertical-s) 0 0', fontWeight: 'var(--wiii-title-md-weight)', fontSize: 'var(--wiii-title-md-size)', lineHeight: 'var(--wiii-title-md-line-height)' }}>
        {title}
      </h3>
      <p style={{ margin: 'var(--wiii-space-vertical-s) 0 0', fontSize: 'var(--wiii-body-size)', lineHeight: 'var(--wiii-body-line-height)', color: 'var(--wiii-text-default-secondary)' }}>
        A short description of the card content.
      </p>
    </div>
  )
}

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  tags: ['autodocs'],
  args: {
    variant: 'outlined',
    children: <ExampleContent />,
  },
  argTypes: {
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '20rem' }}>
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof Card>

export const Outlined: Story = {}

export const Filled: Story = {
  args: { variant: 'filled' },
}

export const LinkTile: Story = {
  args: { href: '#', children: <ExampleContent title="Goes somewhere" /> },
}

export const ButtonTile: Story = {
  args: { onClick: fn(), children: <ExampleContent title="Does something" /> },
}

// Filled cards change with Surface: each area below sets a different data-surface
export const OnSurfaces: Story = {
  decorators: [(Story) => <Story />],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 14rem)', gap: '1rem' }}>
      {[
        { surface: 'static', bg: 'var(--wiii-background-default-primary)' },
        { surface: 'on-primary-bg', bg: 'var(--wiii-background-default-primary)' },
        { surface: 'on-secondary-bg', bg: 'var(--wiii-background-default-secondary)' },
        { surface: 'on-tertiary-bg', bg: 'var(--wiii-background-default-tertiary)' },
      ].map(({ surface, bg }) => (
        <div key={surface} data-surface={surface} style={{ background: bg, padding: '1rem' }}>
          <p style={{ margin: '0 0 0.5rem', fontSize: 'var(--wiii-caption-size)' }}>{surface}</p>
          <Card variant="filled" href="#">
            <ExampleContent />
          </Card>
        </div>
      ))}
    </div>
  ),
}

export const WithButton: Story = {
  render: (args) => (
    <Card variant={args.variant}>
      <div style={{ padding: 'var(--wiii-space-vertical-xxl) var(--wiii-space-horizontal-xxl)', display: 'grid', gap: 'var(--wiii-space-vertical-l)' }}>
        <h3 style={{ margin: 0, fontWeight: 'var(--wiii-title-md-weight)', fontSize: 'var(--wiii-title-md-size)' }}>Card title</h3>
        <p style={{ margin: 0, fontSize: 'var(--wiii-body-size)' }}>Cards can hold other components.</p>
        <div><Button size="small">Learn more</Button></div>
      </div>
    </Card>
  ),
}