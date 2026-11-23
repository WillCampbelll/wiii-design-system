import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Radio } from './Radio'

const meta: Meta<typeof Radio> = {
  title: 'Components/Radio',
  component: Radio,
  tags: ['autodocs'],
  args: {
    label: 'Radio label',
    name: 'example',
    disabled: false,
    onChange: fn(),
  },
}

export default meta
type Story = StoryObj<typeof Radio>

export const Default: Story = {}

export const Selected: Story = {
  args: { defaultChecked: true },
}

export const WithError: Story = {
  args: { defaultChecked: true, error: 'Choose a delivery option' },
}

export const Disabled: Story = {
  args: { disabled: true, defaultChecked: true },
}

export const WithoutLabel: Story = {
  args: { label: undefined, 'aria-label': 'Option A' },
}

// Every Figma variant: Unselected / Selected × Default / Error / Disabled
export const AllStates: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, max-content)', gap: '1.5rem 2rem' }}>
      {(['default', 'error', 'disabled'] as const).map((state) =>
        (['unselected', 'selected'] as const).map((checked) => (
          <Radio
            key={`${state}-${checked}`}
            name={`all-states-${state}-${checked}`}
            label={`${checked}, ${state}`}
            defaultChecked={checked === 'selected'}
            disabled={state === 'disabled'}
            error={state === 'error' ? 'Supporting text' : undefined}
          />
        )),
      )}
    </div>
  ),
}

// Radios work as a group: same name, one choice. Arrow keys move between them.
// <fieldset> and <legend> give the group a name that screen readers announce.
export const Group: Story = {
  render: () => (
    <fieldset style={{ border: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.5rem' }}>
      <legend style={{ marginBottom: '0.5rem', fontSize: 'var(--wiii-label-size)', fontWeight: 'var(--wiii-label-weight)' }}>
        Delivery
      </legend>
      <Radio name="delivery" value="standard" label="Standard (3–5 days)" defaultChecked />
      <Radio name="delivery" value="express" label="Express (1–2 days)" />
      <Radio name="delivery" value="pickup" label="Pick up in store" />
    </fieldset>
  ),
}
