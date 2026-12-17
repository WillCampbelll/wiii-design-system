import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '../Button/Button'
import { Surface } from '../Surface/Surface'
import type { SurfaceLevel } from '../Surface/Surface'
import { MultiSelect, MultiSelectDivider, MultiSelectGroup, MultiSelectItem } from './MultiSelect'
import type { MultiSelectProps, MultiSelectSize, MultiSelectVariant } from './MultiSelect'

// The options used in most stories, like Select's fruit list
const fruits = (
  <>
    <MultiSelectItem value="apple">Apple</MultiSelectItem>
    <MultiSelectItem value="banana">Banana</MultiSelectItem>
    <MultiSelectItem value="blueberry">Blueberry</MultiSelectItem>
    <MultiSelectItem value="grapes">Grapes</MultiSelectItem>
    <MultiSelectItem value="orange">Orange</MultiSelectItem>
  </>
)

const three = ['apple', 'banana', 'blueberry']

const meta: Meta<typeof MultiSelect> = {
  title: 'Components/Multi-Select',
  component: MultiSelect,
  tags: ['autodocs'],
  args: {
    label: 'Label',
    placeholder: 'Select options',
    supportingText: 'Supporting text',
    variant: 'filled',
    size: 'xlarge',
    disabled: false,
    children: fruits,
    onValueChange: fn(),
  },
  // Controls for the Storybook panel (spelled out, since the props are a union that Storybook can't read on its own)
  argTypes: {
    children: { control: false },
    variant: { control: 'inline-radio', options: ['filled', 'outlined'], type: { name: 'string', required: false } },
    size: {
      control: 'inline-radio',
      options: ['xlarge', 'large', 'medium', 'small'],
      type: { name: 'string', required: false },
    },
    label: { control: 'text' },
    placeholder: { control: 'text' },
    supportingText: { control: 'text' },
    error: { control: 'text' },
    disabled: { control: 'boolean' },
    name: { control: 'text' },
    clearLabel: { control: 'text' },
  },
  // 240px wide, like the Figma components. In an app, the field fills whatever it sits in.
  // Stories that lay out several fields themselves set parameters.ownLayout to skip this.
  decorators: [
    (Story, context) =>
      context.parameters.ownLayout ? (
        <Story />
      ) : (
        <div style={{ width: 240 }}>
          <Story />
        </div>
      ),
  ],
}

export default meta
type Story = StoryObj<typeof MultiSelect>

export const Default: Story = {}

// Options Chosen = Yes: the "3 Items" chip. Its × clears every choice.
export const WithChoices: Story = {
  args: { defaultValue: three },
}

export const Outlined: Story = {
  args: { variant: 'outlined', defaultValue: three },
}

export const WithError: Story = {
  args: { defaultValue: three, error: 'Supporting text' },
}

// Disabled with choices has no Figma variant: the chip turns gray and loses its ×
export const Disabled: Story = {
  parameters: { ownLayout: true },
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem', width: 240 }}>
      <MultiSelect {...(args as MultiSelectProps)} disabled label="Nothing chosen" />
      <MultiSelect {...(args as MultiSelectProps)} disabled defaultValue={three} label="With choices" />
    </div>
  ),
}

// Keeping track of the choices yourself (value + onValueChange), and showing them elsewhere
export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<string[]>(['blueberry'])
    return (
      <div style={{ display: 'grid', gap: '1rem' }}>
        <MultiSelect
          {...(args as MultiSelectProps)}
          value={value}
          onValueChange={(next) => {
            setValue(next)
            args.onValueChange?.(next)
          }}
        />
        <output style={{ fontFamily: 'var(--wiii-body-font), sans-serif', fontSize: 14 }}>
          Chosen: {value.length ? value.join(', ') : 'none'}
        </output>
      </div>
    )
  },
}

// Group labels, dividers, a second line and a disabled option
export const WithGroups: Story = {
  args: {
    size: 'small',
    label: 'Food',
    supportingText: undefined,
    defaultValue: ['orange', 'corn'],
    children: (
      <>
        <MultiSelectGroup label="Fruits">
          <MultiSelectItem value="apple">Apple</MultiSelectItem>
          <MultiSelectItem value="orange">Orange</MultiSelectItem>
          <MultiSelectItem value="blueberry" description="In season">
            Blueberry
          </MultiSelectItem>
        </MultiSelectGroup>
        <MultiSelectDivider />
        <MultiSelectGroup label="Vegetables">
          <MultiSelectItem value="carrot">Carrot</MultiSelectItem>
          <MultiSelectItem value="corn">Corn</MultiSelectItem>
          <MultiSelectItem value="green-bean">Green Bean</MultiSelectItem>
          <MultiSelectItem value="kale" disabled>
            Kale (sold out)
          </MultiSelectItem>
        </MultiSelectGroup>
      </>
    ),
  },
}

// More options than fit on screen: the list scrolls
export const LongList: Story = {
  args: {
    label: 'Countries',
    placeholder: 'Choose countries',
    supportingText: undefined,
    children: (
      <>
        {[
          'Argentina', 'Australia', 'Brazil', 'Canada', 'Chile', 'Denmark', 'Egypt', 'Finland', 'France',
          'Germany', 'Ghana', 'India', 'Ireland', 'Japan', 'Kenya', 'Mexico', 'Netherlands', 'New Zealand',
          'Norway', 'Peru', 'Portugal', 'Spain', 'Sweden', 'Tanzania', 'Uganda', 'United Kingdom', 'United States',
        ].map((country) => (
          <MultiSelectItem key={country} value={country}>
            {country}
          </MultiSelectItem>
        ))}
      </>
    ),
  },
}

// Large, Medium and Small move the label above the field. The list's items follow the size.
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {(['xlarge', 'large', 'medium', 'small'] as MultiSelectSize[]).map((size) => (
        <MultiSelect key={size} {...(args as MultiSelectProps)} size={size} label={size} defaultValue={three} />
      ))}
    </div>
  ),
}

// Every style, size and state, like the Figma component set (closed)
export const AllVariants: Story = {
  parameters: { ownLayout: true },
  render: (args) => {
    const states = [
      { name: 'Default', props: {} },
      { name: 'Chosen', props: { defaultValue: three } },
      { name: 'Error', props: { error: 'Supporting text' } },
      { name: 'Error chosen', props: { defaultValue: three, error: 'Supporting text' } },
      { name: 'Disabled', props: { disabled: true } },
    ]
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 200px)', gap: '2rem 1.5rem' }}>
        {states.map((state) =>
          (['filled', 'outlined'] as MultiSelectVariant[]).map((variant) =>
            (['xlarge', 'large', 'medium', 'small'] as MultiSelectSize[]).map((size) => (
              <MultiSelect
                key={`${state.name}-${variant}-${size}`}
                {...(args as MultiSelectProps)}
                {...state.props}
                variant={variant}
                size={size}
                label={state.name}
              />
            )),
          ),
        )}
      </div>
    )
  },
}

// The list open, with three options ticked (Open = Yes, Options Chosen = Yes)
// Left off the Docs page: an open list locks page scrolling and takes focus, which would
// freeze the Docs page and make it jump. Open it from the sidebar instead.
export const Open: Story = {
  tags: ['!autodocs'],
  args: { defaultValue: three, defaultOpen: true },
  decorators: [
    (Story) => (
      <div style={{ width: 240, minHeight: 340 }}>
        <Story />
      </div>
    ),
  ],
}

// On each background: the field and its list follow the Surface they sit on
export const OnSurfaces: Story = {
  parameters: { ownLayout: true },
  render: (args) => (
    <div style={{ display: 'flex', gap: '1rem' }}>
      {(['primary', 'secondary', 'tertiary'] as SurfaceLevel[]).map((level) => (
        <Surface
          key={level}
          level={level}
          style={{ display: 'grid', gap: '1.5rem', width: 240, padding: '1.5rem', boxSizing: 'content-box' }}
        >
          <MultiSelect {...(args as MultiSelectProps)} defaultValue={three} label={`Filled on ${level}`} />
          <MultiSelect {...(args as MultiSelectProps)} variant="outlined" label={`Outlined on ${level}`} />
        </Surface>
      ))}
    </div>
  ),
}

// Inside a form: each chosen value is sent under the field's name
export const InAForm: Story = {
  render: function Render(args) {
    const [sent, setSent] = useState<string>('')
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSent(new FormData(event.currentTarget).getAll('fruit').join(', ') || 'nothing')
        }}
        style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}
      >
        <MultiSelect {...(args as MultiSelectProps)} name="fruit" defaultValue={['apple', 'grapes']} />
        <Button type="submit" size="medium">
          Send
        </Button>
        {sent && <output style={{ fontFamily: 'var(--wiii-body-font), sans-serif', fontSize: 14 }}>Sent: {sent}</output>}
      </form>
    )
  },
}

// Without a visible label, give it an aria-label for screen readers
export const NoLabel: Story = {
  args: {
    label: undefined,
    'aria-label': 'Fruits',
    size: 'medium',
    supportingText: undefined,
  } as Partial<MultiSelectProps>,
}
