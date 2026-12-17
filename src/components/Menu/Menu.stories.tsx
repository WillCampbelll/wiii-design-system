import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Copy, Download, Folder, Info, Pencil, Share, Trash2 } from 'lucide-react'
import {
  Menu,
  MenuButton,
  MenuComboButton,
  MenuDivider,
  MenuGroup,
  MenuIconButton,
  MenuItem,
  MenuSub,
} from './Menu'
import type { MenuAlign, MenuSize } from './Menu'
import { Surface } from '../Surface/Surface'
import type { SurfaceLevel } from '../Surface/Surface'

const meta: Meta<typeof Menu> = {
  title: 'Components/Menu',
  component: Menu,
  tags: ['autodocs'],
  args: { size: 'large', align: 'start', spacing: undefined },
  argTypes: { spacing: { control: 'select', options: [undefined, 'none', '4px', '8px', '16px'] } },
  // Leave room below for the menu to open into
  decorators: [
    (Story) => (
      <div style={{ minHeight: 420 }}>
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof Menu>

// The Figma placeholder menu: two groups of actions
function SampleItems() {
  return (
    <>
      <MenuGroup label="Group Label">
        <MenuItem onSelect={fn()}>Menu action</MenuItem>
        <MenuItem onSelect={fn()}>Menu action</MenuItem>
        <MenuItem onSelect={fn()}>Menu action</MenuItem>
      </MenuGroup>
      <MenuDivider />
      <MenuGroup label="Group Label">
        <MenuItem onSelect={fn()}>Menu action</MenuItem>
        <MenuItem onSelect={fn()}>Menu action</MenuItem>
      </MenuGroup>
    </>
  )
}

// Type = Button. Click it, or focus it and press Enter, Space or the down arrow.
export const Default: Story = {
  render: (args) => (
    <Menu {...args} trigger={<MenuButton>Button</MenuButton>}>
      <SampleItems />
    </Menu>
  ),
}

// Type = Combo Button: the main half runs its own action; the arrow opens the menu
export const ComboButton: Story = {
  render: (args) => (
    <Menu {...args} trigger={<MenuComboButton onClick={fn()}>Button</MenuComboButton>}>
      <SampleItems />
    </Menu>
  ),
}

// Type = Icon Button. It needs an aria-label so screen readers can name it.
export const IconButton: Story = {
  render: (args) => (
    <Menu {...args} trigger={<MenuIconButton aria-label="More actions" />}>
      <SampleItems />
    </Menu>
  ),
}

// Menu Position = Right Aligned: the panel lines up with the trigger's right edge
export const RightAligned: Story = {
  args: { align: 'end' },
  render: (args) => (
    <div style={{ display: 'flex', justifyContent: 'flex-end', width: 400 }}>
      <Menu {...args} trigger={<MenuButton>Button</MenuButton>}>
        <SampleItems />
      </Menu>
    </div>
  ),
}

// The file menu from the Figma sample: icons, shortcuts, submenus and a danger item
export const SampleMenu: Story = {
  args: { size: 'small' },
  render: (args) => (
    <Menu {...args} trigger={<MenuIconButton aria-label="File actions" />}>
      <MenuSub
        inset
        items={
          <>
            <MenuItem onSelect={fn()}>Preview</MenuItem>
            <MenuItem onSelect={fn()}>Text editor</MenuItem>
          </>
        }
      >
        Open with
      </MenuSub>
      <MenuDivider />
      <MenuItem icon={<Download />} onSelect={fn()}>
        Download
      </MenuItem>
      <MenuItem icon={<Pencil />} shortcut="R" onSelect={fn()}>
        Rename
      </MenuItem>
      <MenuItem icon={<Copy />} shortcut="C" onSelect={fn()}>
        Make a copy
      </MenuItem>
      <MenuDivider />
      <MenuSub
        icon={<Share />}
        items={
          <>
            <MenuItem onSelect={fn()}>Share with people</MenuItem>
            <MenuItem onSelect={fn()}>Copy link</MenuItem>
          </>
        }
      >
        Share
      </MenuSub>
      <MenuSub
        icon={<Folder />}
        items={
          <>
            <MenuItem onSelect={fn()}>Move</MenuItem>
            <MenuItem onSelect={fn()}>Add to starred</MenuItem>
          </>
        }
      >
        Organize
      </MenuSub>
      <MenuSub
        icon={<Info />}
        items={
          <>
            <MenuItem onSelect={fn()}>Details</MenuItem>
            <MenuItem onSelect={fn()}>Activity</MenuItem>
          </>
        }
      >
        Information
      </MenuSub>
      <MenuDivider />
      <MenuItem variant="danger" icon={<Trash2 />} onSelect={fn()}>
        Move to trash
      </MenuItem>
    </Menu>
  ),
}

// Line 2 in Figma, and a disabled item
export const DescriptionsAndDisabled: Story = {
  render: (args) => (
    <Menu {...args} trigger={<MenuButton>Export</MenuButton>}>
      <MenuItem description="Best for printing" onSelect={fn()}>
        PDF
      </MenuItem>
      <MenuItem description="Editable in Word" onSelect={fn()}>
        Word document
      </MenuItem>
      <MenuItem description="Needs a paid plan" disabled>
        PowerPoint
      </MenuItem>
    </Menu>
  ),
}

// The panel and the open icon button use Surface/Default, so they follow the background
// the menu opens over. (Menus here are held open, just for viewing.)
export const OnSurfaces: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1rem' }}>
      {(['primary', 'secondary', 'tertiary'] as SurfaceLevel[]).map((level) => (
        <Surface key={level} level={level} style={{ width: 220, height: 400, padding: 'var(--wiii-space-vertical-l)' }}>
          <Menu size="small" open modal={false} trigger={<MenuIconButton aria-label={`${level} menu`} />}>
            <SampleItems />
          </Menu>
        </Surface>
      ))}
    </div>
  ),
}

// Every Figma variant, open: Type × Size × Menu Position.
// (Menus here are held open and don't block each other, just for viewing.)
export const AllVariants: Story = {
  decorators: [
    (Story) => (
      <div style={{ minHeight: 1500 }}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 200px)', rowGap: 400, columnGap: 24 }}>
      {(['button', 'combo', 'icon'] as const).map((type) =>
        (['start', 'end'] as MenuAlign[]).map((align) =>
          (['large', 'medium', 'small'] as MenuSize[]).map((size) => (
            <div
              key={`${type}-${align}-${size}`}
              style={{ display: 'flex', justifyContent: align === 'end' ? 'flex-end' : 'flex-start' }}
            >
              <Menu
                size={size}
                align={align}
                open
                modal={false}
                trigger={
                  type === 'button' ? (
                    <MenuButton>Button</MenuButton>
                  ) : type === 'combo' ? (
                    <MenuComboButton>Button</MenuComboButton>
                  ) : (
                    <MenuIconButton aria-label="More actions" />
                  )
                }
              >
                <SampleItems />
              </Menu>
            </div>
          )),
        ),
      )}
    </div>
  ),
}
