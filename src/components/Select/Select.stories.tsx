import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Surface } from '../Surface/Surface'
import type { SurfaceLevel } from '../Surface/Surface'
import { Select, SelectDivider, SelectGroup, SelectItem } from './Select'
import type { SelectProps, SelectSize, SelectVariant } from './Select'

// The options used in most stories, like the fruit list in Figma
const fruits = (
  <>
    <SelectItem value="apple">Apple</SelectItem>
    <SelectItem value="banana">Banana</SelectItem>
    <SelectItem value="blueberry">Blueberry</SelectItem>
    <SelectItem value="grapes">Grapes</SelectItem>
    <SelectItem value="orange">Orange</SelectItem>
  </>
)

const meta: Meta<typeof Select> = {
  title: 'Components/Select',
  component: Select,
  tags: ['autodocs'],
  args: {
    label: 'Label',
    placeholder: 'Select an option',
    supportingText: 'Supporting text',
    variant: 'filled',
    size: 'xlarge',
    disabled: false,
    children: fruits,
    onValueChange: fn(),
  },
  // Controls for the Storybook panel (spelled out, since Select's props are a union that Storybook can't read on its own)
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
type Story = StoryObj<typeof Select>

export const Default: Story = {}

// Option Chosen = Yes
export const WithChoice: Story = {
  args: { defaultValue: 'blueberry' },
}

export const Outlined: Story = {
  args: { variant: 'outlined' },
}

export const WithError: Story = {
  args: { defaultValue: 'blueberry', error: 'Supporting text' },
}

export const Disabled: Story = {
  args: { disabled: true },
}

// Group labels and dividers, like the Pick One list on the Option List page
export const WithGroups: Story = {
  args: {
    size: 'small',
    label: 'Food',
    supportingText: undefined,
    children: (
      <>
        <SelectGroup label="Fruits">
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="orange">Orange</SelectItem>
          <SelectItem value="blueberry">Blueberry</SelectItem>
        </SelectGroup>
        <SelectDivider />
        <SelectGroup label="Vegetables">
          <SelectItem value="carrot">Carrot</SelectItem>
          <SelectItem value="corn">Corn</SelectItem>
          <SelectItem value="green-bean">Green Bean</SelectItem>
          <SelectItem value="kale" disabled>
            Kale (sold out)
          </SelectItem>
        </SelectGroup>
      </>
    ),
  },
}

// More options than fit on screen: the list scrolls
export const LongList: Story = {
  args: {
    label: 'Country',
    placeholder: 'Choose a country',
    supportingText: undefined,
    children: (
      <>
        {[
          'Argentina', 'Australia', 'Brazil', 'Canada', 'Chile', 'Denmark', 'Egypt', 'Finland', 'France',
          'Germany', 'Ghana', 'India', 'Ireland', 'Japan', 'Kenya', 'Mexico', 'Netherlands', 'New Zealand',
          'Norway', 'Peru', 'Portugal', 'Spain', 'Sweden', 'Tanzania', 'Uganda', 'United Kingdom', 'United States',
        ].map((country) => (
          <SelectItem key={country} value={country}>
            {country}
          </SelectItem>
        ))}
      </>
    ),
  },
}

// Large, Medium and Small move the label above the field. The list's items follow the size.
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {(['xlarge', 'large', 'medium', 'small'] as SelectSize[]).map((size) => (
        <Select key={size} {...(args as SelectProps)} size={size} label={size} />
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
      { name: 'Chosen', props: { defaultValue: 'orange' } },
      { name: 'Error', props: { defaultValue: 'orange', error: 'Supporting text' } },
      { name: 'Disabled', props: { disabled: true } },
    ]
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 200px)', gap: '2rem 1.5rem' }}>
        {states.map((state) =>
          (['filled', 'outlined'] as SelectVariant[]).map((variant) =>
            (['xlarge', 'large', 'medium', 'small'] as SelectSize[]).map((size) => (
              <Select
                key={`${state.name}-${variant}-${size}`}
                {...(args as SelectProps)}
                {...state.props}
                variant={variant}
                size={size}
                label={`${state.name}`}
              />
            )),
          ),
        )}
      </div>
    )
  },
}

// The list open, with an option chosen (Open = Yes, Option Chosen = Yes)
// Left off the Docs page: an open list locks page scrolling and takes focus, which would
// freeze the Docs page and make it jump. Open it from the sidebar instead.
export const Open: Story = {
  tags: ['!autodocs'],
  args: { defaultValue: 'blueberry', defaultOpen: true },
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
        <Surface key={level} level={level} style={{ display: 'grid', gap: '1.5rem', width: 240, padding: '1.5rem', boxSizing: 'content-box' }}>
          <Select {...(args as SelectProps)} label={`Filled on ${level}`} />
          <Select {...(args as SelectProps)} variant="outlined" label={`Outlined on ${level}`} />
        </Surface>
      ))}
    </div>
  ),
}

// Without a visible label, give it an aria-label for screen readers
export const NoLabel: Story = {
  args: { label: undefined, 'aria-label': 'Fruit', size: 'medium', supportingText: undefined } as Partial<SelectProps>,
}
