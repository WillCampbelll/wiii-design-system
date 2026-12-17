import type { ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Check, ChevronRight, Circle, Copy, Download } from 'lucide-react'
import list from './OptionList.module.css'

// Option List is the shared look of Menu, Select and Combobox. Each of those gets its
// behavior from its own Radix part and its look from these classes. This page shows the
// look on its own: every size, spacing, state and decoration, like the Option List page in Figma.

type Size = 'large' | 'medium' | 'small' | 'xsmall'
type Spacing = 'default' | 'none' | '4px' | '8px' | '16px'

const spacingClass: Record<Spacing, string | undefined> = {
  default: undefined,
  none: list.spacingNone,
  '4px': list.spacing4,
  '8px': list.spacing8,
  '16px': list.spacing16,
}

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

function Panel({
  size,
  spacing = 'default',
  keyboard,
  width = 200,
  children,
}: {
  size: Size
  spacing?: Spacing
  keyboard?: boolean
  width?: number
  children: ReactNode
}) {
  return (
    <div
      className={cx(list.panel, list[size], spacingClass[spacing])}
      data-input={keyboard ? 'keyboard' : 'pointer'}
      style={{ width }}
    >
      {children}
    </div>
  )
}

function Item({
  size,
  children,
  icon,
  inset,
  shortcut,
  description,
  checked,
  submenu,
  danger,
  highlighted,
  disabled,
}: {
  size: Size
  children: ReactNode
  icon?: ReactNode
  inset?: boolean
  shortcut?: string
  description?: string
  checked?: boolean
  submenu?: boolean
  danger?: boolean
  highlighted?: boolean
  disabled?: boolean
}) {
  return (
    <div
      className={cx(list.item, list[size], danger && list.danger, inset && !icon && list.inset)}
      data-highlighted={highlighted ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
    >
      {icon && <span className={list.icon}>{icon}</span>}
      <span className={list.itemText}>
        <span>{children}</span>
        {description && <span className={list.description}>{description}</span>}
      </span>
      {shortcut && <span className={list.shortcut}>{shortcut}</span>}
      {checked && (
        <span className={cx(list.icon, list.check)}>
          <Check />
        </span>
      )}
      {submenu && (
        <span className={list.icon}>
          <ChevronRight />
        </span>
      )}
    </div>
  )
}

const Label = ({ children }: { children: ReactNode }) => <div className={list.groupLabel}>{children}</div>
const Divider = () => <div className={list.divider} role="separator" />

const meta: Meta = {
  title: 'Foundations/Option List',
}

export default meta
type Story = StoryObj

// Any size with any spacing. "default" follows Shape/Panel Padding:
// 0 on Square, 8px on Round and Circular. Try the Shape toolbar.
export const SizesAndSpacing: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 200px)', gap: '1.5rem', alignItems: 'start' }}>
      {(['large', 'medium', 'small', 'xsmall'] as Size[]).map((size) =>
        (['default', 'none', '4px', '8px', '16px'] as Spacing[]).map((spacing) => (
          <div key={`${size}-${spacing}`} style={{ display: 'grid', gap: 8 }}>
            <Panel size={size} spacing={spacing}>
              <Label>Group Label</Label>
              <Item size={size}>Option Item</Item>
              <Item size={size}>Option Item</Item>
              <Divider />
              <Label>Group Label</Label>
              <Item size={size} danger>
                Option Item
              </Item>
            </Panel>
            <span style={{ fontSize: 'var(--wiii-caption-size)', color: 'var(--wiii-text-default-secondary)' }}>
              Size = {size}, Spacing = {spacing}
            </span>
          </div>
        )),
      )}
    </div>
  ),
}

// States: Hover is a mouse over the item; Focus is the keyboard on it
export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'start' }}>
      <Panel size="medium">
        <Label>Mouse</Label>
        <Item size="medium">Default</Item>
        <Item size="medium" highlighted>
          Hover
        </Item>
        <Item size="medium" danger>
          Danger
        </Item>
        <Item size="medium" danger highlighted>
          Danger hover
        </Item>
        <Item size="medium" disabled>
          Disabled
        </Item>
      </Panel>
      <Panel size="medium" keyboard>
        <Label>Keyboard</Label>
        <Item size="medium">Default</Item>
        <Item size="medium" highlighted>
          Focus
        </Item>
        <Item size="medium" danger>
          Danger
        </Item>
        <Item size="medium" danger highlighted>
          Danger focus
        </Item>
      </Panel>
    </div>
  ),
}

// Decorations: an icon, a blank space (lines text up with icons), text such as a shortcut,
// a second line, the submenu arrow, and the check on a chosen item
export const Decorations: Story = {
  render: () => (
    <Panel size="medium" width={240}>
      <Item size="medium" icon={<Download />}>
        Icon
      </Item>
      <Item size="medium" inset>
        Blank (lines up with icons)
      </Item>
      <Item size="medium" icon={<Copy />} shortcut="C">
        Text (shortcut)
      </Item>
      <Item size="medium" icon={<Circle />} description="Line 2">
        Two lines
      </Item>
      <Item size="medium" inset submenu>
        Submenu
      </Item>
      <Item size="medium" checked>
        Chosen
      </Item>
    </Panel>
  ),
}

// A pick-one list, as Select will show it: the chosen item has a check, and the
// gray fill follows the mouse or keyboard (here on Orange)
export const PickOne: Story = {
  render: () => (
    <Panel size="small">
      <Label>Fruits</Label>
      <Item size="small">Apple</Item>
      <Item size="small" highlighted>
        Orange
      </Item>
      <Item size="small" checked>
        Blueberry
      </Item>
      <Divider />
      <Label>Vegetables</Label>
      <Item size="small">Carrot</Item>
      <Item size="small">Corn</Item>
      <Item size="small">Green Bean</Item>
    </Panel>
  ),
}
