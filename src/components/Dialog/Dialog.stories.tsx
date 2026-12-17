import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button } from '../Button/Button'
import { Select, SelectItem } from '../Select/Select'
import { TextInput } from '../TextInput/TextInput'
import { AlertDialog, Dialog, DialogClose } from './Dialog'
import type { DialogProps, DialogSize } from './Dialog'

// The usual footer: Cancel closes the dialog; Confirm does the work, then closes it too
const footer = (onConfirm?: () => void) => (
  <>
    <DialogClose asChild>
      <Button variant="outline" size="medium">
        Cancel
      </Button>
    </DialogClose>
    <DialogClose asChild>
      <Button size="medium" onClick={onConfirm}>
        Confirm
      </Button>
    </DialogClose>
  </>
)

const meta: Meta<typeof Dialog> = {
  title: 'Components/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  args: {
    title: 'Dialog title',
    description: 'Supporting text that explains what this dialog is for and what happens next.',
    size: 'medium',
    trigger: <Button>Open dialog</Button>,
    footer: footer(),
    onOpenChange: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    title: { control: 'text' },
    description: { control: 'text' },
    trigger: { control: false },
    footer: { control: false },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          '`Dialog` (Type = Standard in Figma) and `AlertDialog` (Type = Alert). Each story has a button that opens the dialog. Stories named "Open" start open; they are left off this page, because an open dialog takes over the whole page.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof Dialog>

/* ----------------------------------------------------------------
   Dialog (Type = Standard)
---------------------------------------------------------------- */
export const Default: Story = {}

// Something in the Content slot: a field to fill in
export const WithContent: Story = {
  args: {
    title: 'Rename project',
    description: 'Pick a name your team will recognize.',
    trigger: <Button>Rename project</Button>,
    children: <TextInput label="Project name" variant="outlined" size="medium" defaultValue="Project Atlas" />,
  },
}

// Small 400px, Medium 560px, Large 720px
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: '1rem' }}>
      {(['small', 'medium', 'large'] as DialogSize[]).map((size) => (
        <Dialog key={size} {...(args as DialogProps)} size={size} trigger={<Button variant="outline">{size}</Button>} />
      ))}
    </div>
  ),
}

// Show Description = No, Show Footer = No: just a title, the ×, and content
export const TitleOnly: Story = {
  args: {
    title: 'Keyboard shortcuts',
    description: undefined,
    footer: undefined,
    trigger: <Button variant="outline">Show shortcuts</Button>,
    children: (
      <ul style={{ margin: 0, paddingLeft: '1.25rem', fontFamily: 'var(--wiii-body-font), sans-serif', fontSize: 14, lineHeight: '20px' }}>
        <li>⌘ K: Search</li>
        <li>⌘ N: New project</li>
        <li>⌘ /: Show this list</li>
      </ul>
    ),
  },
}

// A Select inside the dialog: its list opens on top of the dialog
export const WithSelect: Story = {
  args: {
    title: 'Move project',
    description: 'Choose the team that will own this project.',
    trigger: <Button>Move project</Button>,
    children: (
      <Select label="Team" size="medium" variant="outlined" placeholder="Choose a team">
        <SelectItem value="design">Design</SelectItem>
        <SelectItem value="engineering">Engineering</SelectItem>
        <SelectItem value="marketing">Marketing</SelectItem>
      </Select>
    ),
  },
}

// More than fits on screen: the body scrolls, the title and buttons stay put
export const LongContent: Story = {
  args: {
    title: 'Terms of use',
    description: undefined,
    trigger: <Button variant="outline">Read terms</Button>,
    children: (
      <div style={{ fontFamily: 'var(--wiii-body-font), sans-serif', fontSize: 14, lineHeight: '20px' }}>
        {Array.from({ length: 30 }, (_, i) => (
          <p key={i} style={{ margin: '0 0 12px' }}>
            {i + 1}. This paragraph is placeholder text that fills the dialog so you can see the body scroll while the
            title and buttons stay in place.
          </p>
        ))}
      </div>
    ),
  },
}

// Opening and closing it yourself, with open + onOpenChange
export const Controlled: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false)
    const [saved, setSaved] = useState('')
    return (
      <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
        <Button onClick={() => setOpen(true)}>Rename project</Button>
        <Dialog
          {...(args as DialogProps)}
          trigger={undefined}
          open={open}
          onOpenChange={(next) => {
            setOpen(next)
            args.onOpenChange?.(next)
          }}
          title="Rename project"
          description="Pick a name your team will recognize."
          footer={footer(() => setSaved('Saved'))}
        >
          <TextInput label="Project name" variant="outlined" size="medium" defaultValue="Project Atlas" />
        </Dialog>
        {saved && <output style={{ fontFamily: 'var(--wiii-body-font), sans-serif', fontSize: 14 }}>{saved}</output>}
      </div>
    )
  },
}

// Left off the Docs page: an open dialog takes over the whole page.
export const Open: Story = {
  tags: ['!autodocs'],
  args: { defaultOpen: true },
}

/* ----------------------------------------------------------------
   AlertDialog (Type = Alert)
---------------------------------------------------------------- */
type AlertStory = StoryObj<typeof AlertDialog>

export const Alert: AlertStory = {
  render: (args) => <AlertDialog {...args} />,
  args: {
    title: 'Delete project?',
    description: 'This permanently deletes the project and its files. You can’t undo this.',
    actionLabel: 'Delete',
    size: 'small',
    trigger: <Button variant="danger-outline">Delete project</Button>,
    onAction: fn(),
  },
}

// actionVariant="primary": for an important step that isn't destructive
export const AlertPrimary: AlertStory = {
  render: (args) => <AlertDialog {...args} />,
  args: {
    title: 'Publish changes?',
    description: 'Everyone on your team will see the new version right away.',
    actionLabel: 'Publish',
    actionVariant: 'primary',
    size: 'small',
    trigger: <Button>Publish</Button>,
    onAction: fn(),
  },
}

// Left off the Docs page: an open dialog takes over the whole page.
export const AlertOpen: AlertStory = {
  tags: ['!autodocs'],
  render: (args) => <AlertDialog {...args} />,
  args: { ...Alert.args, defaultOpen: true },
}
