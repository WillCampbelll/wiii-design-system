import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Checkbox } from './Checkbox'

const meta: Meta<typeof Checkbox> = {
  title: 'Components/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  args: {
    label: 'Checkbox label',
    indeterminate: false,
    disabled: false,
    onChange: fn(),
  },
}

export default meta
type Story = StoryObj<typeof Checkbox>

export const Default: Story = {}

export const Checked: Story = {
  args: { defaultChecked: true },
}

export const Indeterminate: Story = {
  args: { indeterminate: true },
}

export const WithError: Story = {
  args: { label: 'I accept the terms', error: 'You need to accept the terms to continue' },
}

export const Disabled: Story = {
  args: { disabled: true, defaultChecked: true },
}

export const WithoutLabel: Story = {
  args: { label: undefined, 'aria-label': 'Select row' },
}

// Every Figma variant: Unchecked / Checked / Indeterminate × Default / Error / Disabled
export const AllStates: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, max-content)', gap: '1.5rem 2rem' }}>
      {(['default', 'error', 'disabled'] as const).map((state) =>
        (['unchecked', 'checked', 'indeterminate'] as const).map((checked) => (
          <Checkbox
            key={`${state}-${checked}`}
            label={`${checked}, ${state}`}
            defaultChecked={checked === 'checked'}
            indeterminate={checked === 'indeterminate'}
            disabled={state === 'disabled'}
            error={state === 'error' ? 'Supporting text' : undefined}
          />
        )),
      )}
    </div>
  ),
}

// A real use of Indeterminate: a "select all" box above a list
function SelectAllExample() {
  const [selected, setSelected] = useState(['Apples'])
  const items = ['Apples', 'Oranges', 'Pears']
  const allChecked = selected.length === items.length
  const someChecked = selected.length > 0 && !allChecked

  return (
    <div style={{ display: 'grid', gap: '0.5rem' }}>
      <Checkbox
        label="All fruit"
        checked={allChecked}
        indeterminate={someChecked}
        onChange={() => setSelected(allChecked ? [] : items)}
      />
      <div style={{ display: 'grid', gap: '0.5rem', paddingLeft: '1.75rem' }}>
        {items.map((item) => (
          <Checkbox
            key={item}
            label={item}
            checked={selected.includes(item)}
            onChange={() =>
              setSelected((current) =>
                current.includes(item) ? current.filter((i) => i !== item) : [...current, item],
              )
            }
          />
        ))}
      </div>
    </div>
  )
}

export const SelectAll: Story = {
  render: () => <SelectAllExample />,
}
