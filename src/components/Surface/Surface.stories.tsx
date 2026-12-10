import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card/Card'
import { TextInput } from '../TextInput/TextInput'
import { Toggle } from '../Toggle/Toggle'
import { Surface } from './Surface'
import type { SurfaceLevel } from './Surface'

const meta: Meta<typeof Surface> = {
  title: 'Foundations/Surface',
  component: Surface,
  tags: ['autodocs'],
  args: { level: 'secondary' },
}

export default meta
type Story = StoryObj<typeof Surface>

// A few components whose colors depend on the Surface mode
function Sample() {
  return (
    <div style={{ display: 'grid', gap: 'var(--wiii-space-vertical-l)', width: 240 }}>
      <TextInput variant="filled" label="Filled" placeholder="Placeholder text" />
      <TextInput variant="outlined" label="Outlined" placeholder="Placeholder text" />
      <Toggle label="Toggle" />
      <Card variant="filled">
        <p style={{ margin: 0, padding: 'var(--wiii-space-vertical-l) var(--wiii-space-horizontal-l)' }}>Filled card</p>
      </Card>
    </div>
  )
}

export const Default: Story = {
  render: (args) => (
    <Surface {...args} style={{ padding: 'var(--wiii-space-vertical-xl) var(--wiii-space-horizontal-xl)' }}>
      <Sample />
    </Surface>
  ),
}

// The same components on each background. Filled fields, Toggle tracks and filled cards
// change to stay visible; Outlined fields keep their white background.
export const AllLevels: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem' }}>
      {(['primary', 'secondary', 'tertiary'] as SurfaceLevel[]).map((level) => (
        <Surface key={level} level={level} style={{ padding: 'var(--wiii-space-vertical-xl) var(--wiii-space-horizontal-xl)' }}>
          <p style={{ margin: '0 0 1rem', fontSize: 'var(--wiii-caption-size)' }}>{level}</p>
          <Sample />
        </Surface>
      ))}
    </div>
  ),
}

// Surfaces nest: a tertiary panel inside a secondary section. The closest one wins.
export const Nested: Story = {
  render: () => (
    <Surface level="secondary" style={{ padding: 'var(--wiii-space-vertical-xl) var(--wiii-space-horizontal-xl)', display: 'flex', gap: '2rem' }}>
      <TextInput label="On secondary" placeholder="Placeholder text" />
      <Surface level="tertiary" as="aside" style={{ padding: 'var(--wiii-space-vertical-xl) var(--wiii-space-horizontal-xl)' }}>
        <TextInput label="On tertiary" placeholder="Placeholder text" />
      </Surface>
    </Surface>
  ),
}
