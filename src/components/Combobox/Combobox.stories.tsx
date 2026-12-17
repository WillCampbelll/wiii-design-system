import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn, userEvent, within } from 'storybook/test'
import { Button } from '../Button/Button'
import { Surface } from '../Surface/Surface'
import type { SurfaceLevel } from '../Surface/Surface'
import { Combobox, MultiCombobox } from './Combobox'
import type { ComboboxOption, ComboboxProps, ComboboxSize, ComboboxVariant, MultiComboboxProps } from './Combobox'

// The options used in most stories
const fruits: ComboboxOption[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'blueberry', label: 'Blueberry' },
  { value: 'grapes', label: 'Grapes' },
  { value: 'orange', label: 'Orange' },
  { value: 'pineapple', label: 'Pineapple' },
  { value: 'strawberry', label: 'Strawberry' },
]

// Groups, a second line, and a disabled option
const food: ComboboxOption[] = [
  { value: 'apple', label: 'Apple', group: 'Fruits' },
  { value: 'orange', label: 'Orange', group: 'Fruits' },
  { value: 'blueberry', label: 'Blueberry', description: 'In season', group: 'Fruits' },
  { value: 'carrot', label: 'Carrot', group: 'Vegetables' },
  { value: 'corn', label: 'Corn', group: 'Vegetables' },
  { value: 'green-bean', label: 'Green Bean', group: 'Vegetables' },
  { value: 'kale', label: 'Kale (sold out)', group: 'Vegetables', disabled: true },
]

const countries: ComboboxOption[] = [
  'Argentina', 'Australia', 'Brazil', 'Canada', 'Chile', 'Denmark', 'Egypt', 'Finland', 'France',
  'Germany', 'Ghana', 'India', 'Ireland', 'Japan', 'Kenya', 'Mexico', 'Netherlands', 'New Zealand',
  'Norway', 'Peru', 'Portugal', 'Spain', 'Sweden', 'Tanzania', 'Uganda', 'United Kingdom', 'United States',
].map((country) => ({ value: country, label: country }))

const three = ['apple', 'banana', 'blueberry']
const sizes: ComboboxSize[] = ['xlarge', 'large', 'medium', 'small']
const variants: ComboboxVariant[] = ['filled', 'outlined']

// Shared Storybook controls (spelled out, since the props are a union that Storybook can't read on its own)
const argTypes = {
  options: { control: false },
  variant: { control: 'inline-radio', options: variants, type: { name: 'string', required: false } },
  size: { control: 'inline-radio', options: sizes, type: { name: 'string', required: false } },
  label: { control: 'text' },
  placeholder: { control: 'text' },
  supportingText: { control: 'text' },
  error: { control: 'text' },
  disabled: { control: 'boolean' },
  name: { control: 'text' },
  emptyText: { control: 'text' },
} as const

const meta: Meta<typeof Combobox> = {
  title: 'Components/Combobox',
  component: Combobox,
  tags: ['autodocs'],
  args: {
    label: 'Label',
    supportingText: 'Supporting text',
    variant: 'filled',
    size: 'xlarge',
    disabled: false,
    options: fruits,
    onValueChange: fn(),
  },
  argTypes,
  parameters: {
    docs: {
      description: {
        component:
          '`Combobox` (Combobox - Single in Figma) picks one option; `MultiCombobox` (Combobox - Multi) ticks several. Type to filter the list; the arrow keys move through it; Enter picks.',
      },
    },
  },
  // 240px wide, like the Figma components. Stories that lay out several fields set parameters.ownLayout.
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
type Story = StoryObj<typeof Combobox>

/* ----------------------------------------------------------------
   Combobox - Single
---------------------------------------------------------------- */
export const Default: Story = {}

// Option Chosen = Yes: the option's text, and the × that clears it
export const WithChoice: Story = {
  args: { defaultValue: 'blueberry' },
}

export const Outlined: Story = {
  args: { variant: 'outlined', defaultValue: 'blueberry' },
}

export const WithError: Story = {
  args: { defaultValue: 'blueberry', error: 'Supporting text' },
}

export const Disabled: Story = {
  parameters: { ownLayout: true },
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem', width: 240 }}>
      <Combobox {...(args as ComboboxProps)} disabled label="Nothing chosen" />
      <Combobox {...(args as ComboboxProps)} disabled defaultValue="blueberry" label="With a choice" />
    </div>
  ),
}

// Groups, dividers, a second line and a disabled option
export const WithGroups: Story = {
  args: { size: 'small', label: 'Food', supportingText: undefined, options: food },
}

// More options than fit on screen: the list scrolls. Typing narrows it down.
export const LongList: Story = {
  args: { label: 'Country', placeholder: 'Find a country...', supportingText: undefined, options: countries },
}

// Keeping track of the choice yourself (value + onValueChange)
export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<string | null>('orange')
    return (
      <div style={{ display: 'grid', gap: '1rem' }}>
        <Combobox
          {...(args as ComboboxProps)}
          value={value}
          onValueChange={(next) => {
            setValue(next)
            args.onValueChange?.(next)
          }}
        />
        <output style={{ fontFamily: 'var(--wiii-body-font), sans-serif', fontSize: 14 }}>Chosen: {value ?? 'none'}</output>
      </div>
    )
  },
}

// Large, Medium and Small move the label above the field
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {sizes.map((size) => (
        <Combobox key={size} {...(args as ComboboxProps)} size={size} label={size} defaultValue="blueberry" />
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
      { name: 'Chosen', props: { defaultValue: 'blueberry' } },
      { name: 'Error', props: { error: 'Supporting text' } },
      { name: 'Error chosen', props: { defaultValue: 'blueberry', error: 'Supporting text' } },
      { name: 'Disabled', props: { disabled: true } },
    ]
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 200px)', gap: '2rem 1.5rem' }}>
        {states.map((state) =>
          variants.map((variant) =>
            sizes.map((size) => (
              <Combobox
                key={`${state.name}-${variant}-${size}`}
                {...(args as ComboboxProps)}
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

// Left off the Docs page: an open list takes focus, which would make the Docs page jump.
// The list open, with an option chosen (Open = Yes, Option Chosen = Yes)
export const Open: Story = {
  tags: ['!autodocs'],
  args: { defaultValue: 'blueberry', defaultOpen: true },
  decorators: [
    (Story) => (
      <div style={{ width: 240, minHeight: 420 }}>
        <Story />
      </div>
    ),
  ],
}

// Typing something that doesn't match shows "No matches". (Left off the Docs page: it types into the field.)
export const NoMatches: Story = {
  tags: ['!autodocs'],
  decorators: [
    (Story) => (
      <div style={{ width: 240, minHeight: 200 }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    await userEvent.type(within(canvasElement).getByRole('combobox'), 'kiwi')
  },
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
          <Combobox {...(args as ComboboxProps)} defaultValue="blueberry" label={`Single on ${level}`} />
          <MultiCombobox
            {...(args as MultiComboboxProps)}
            variant="outlined"
            defaultValue={three}
            onValueChange={undefined}
            label={`Multi on ${level}`}
          />
        </Surface>
      ))}
    </div>
  ),
}

// Without a visible label, give it an aria-label for screen readers
export const NoLabel: Story = {
  args: { label: undefined, 'aria-label': 'Fruit', size: 'medium', supportingText: undefined } as Partial<ComboboxProps>,
}

/* ----------------------------------------------------------------
   Combobox - Multi
---------------------------------------------------------------- */
type MultiStory = StoryObj<typeof MultiCombobox>
const multiArgs = { onValueChange: fn() }

export const Multi: MultiStory = {
  render: (args) => <MultiCombobox {...(args as MultiComboboxProps)} />,
  args: multiArgs,
}

// Options Chosen = Yes: "3 Items" while you're elsewhere; just "3" while typing, to leave room
export const MultiWithChoices: MultiStory = {
  render: (args) => <MultiCombobox {...(args as MultiComboboxProps)} />,
  args: { ...multiArgs, defaultValue: three },
}

export const MultiSizes: MultiStory = {
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {sizes.map((size) => (
        <MultiCombobox key={size} {...(args as MultiComboboxProps)} size={size} label={size} defaultValue={three} />
      ))}
    </div>
  ),
  args: multiArgs,
}

export const MultiAllVariants: MultiStory = {
  parameters: { ownLayout: true },
  args: multiArgs,
  render: (args) => {
    const states = [
      { name: 'Default', props: {} },
      { name: 'Chosen', props: { defaultValue: three } },
      { name: 'Error', props: { error: 'Supporting text' } },
      { name: 'Error chosen', props: { defaultValue: three, error: 'Supporting text' } },
      { name: 'Disabled', props: { disabled: true } },
      { name: 'Disabled chosen', props: { disabled: true, defaultValue: three } },
    ]
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 200px)', gap: '2rem 1.5rem' }}>
        {states.map((state) =>
          variants.map((variant) =>
            sizes.map((size) => (
              <MultiCombobox
                key={`${state.name}-${variant}-${size}`}
                {...(args as MultiComboboxProps)}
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

export const MultiWithGroups: MultiStory = {
  render: (args) => <MultiCombobox {...(args as MultiComboboxProps)} />,
  args: { ...multiArgs, size: 'small', label: 'Food', supportingText: undefined, options: food, defaultValue: ['orange', 'corn'] },
}

// Left off the Docs page: an open list takes focus, which would make the Docs page jump.
export const MultiOpen: MultiStory = {
  tags: ['!autodocs'],
  render: (args) => <MultiCombobox {...(args as MultiComboboxProps)} />,
  args: { ...multiArgs, defaultValue: three, defaultOpen: true },
  decorators: [
    (Story) => (
      <div style={{ width: 240, minHeight: 420 }}>
        <Story />
      </div>
    ),
  ],
}

// Inside a form: each chosen value is sent under the field's name
export const MultiInAForm: MultiStory = {
  args: multiArgs,
  render: function Render(args) {
    const [sent, setSent] = useState('')
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSent(new FormData(event.currentTarget).getAll('fruit').join(', ') || 'nothing')
        }}
        style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}
      >
        <MultiCombobox {...(args as MultiComboboxProps)} name="fruit" defaultValue={['apple', 'grapes']} />
        <Button type="submit" size="medium">
          Send
        </Button>
        {sent && <output style={{ fontFamily: 'var(--wiii-body-font), sans-serif', fontSize: 14 }}>Sent: {sent}</output>}
      </form>
    )
  },
}
