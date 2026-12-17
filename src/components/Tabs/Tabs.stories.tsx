import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Bell, Circle, CreditCard, User } from 'lucide-react'
import { Button } from '../Button/Button'
import { Tab, TabList, TabPanel, Tabs } from './Tabs'
import type { TabsSize, TabsVariant } from './Tabs'

const meta: Meta<typeof Tabs> = {
  title: 'Components/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  args: { variant: 'underline', size: 'large', divider: true, indicator: true, defaultValue: 'account' },
}

export default meta
type Story = StoryObj<typeof Tabs>

// Simple panel content for the examples
function Panel({ children }: { children: string }) {
  return (
    <p style={{ margin: 0, padding: 'var(--wiii-space-vertical-l) 0', fontSize: 'var(--wiii-body-size)' }}>{children}</p>
  )
}

// The three panels used by most stories. Every tab needs a panel with the same value.
function SettingsPanels() {
  return (
    <>
      <TabPanel value="account">
        <Panel>Account settings go here.</Panel>
      </TabPanel>
      <TabPanel value="billing">
        <Panel>Billing settings go here.</Panel>
      </TabPanel>
      <TabPanel value="notifications">
        <Panel>Notification settings go here.</Panel>
      </TabPanel>
    </>
  )
}

// Three tabs with panels. Click a tab, or use the arrow keys once a tab has focus.
export const Default: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label="Settings">
        <Tab value="account">Account</Tab>
        <Tab value="billing">Billing</Tab>
        <Tab value="notifications">Notifications</Tab>
      </TabList>
      <SettingsPanels />
    </Tabs>
  ),
}

export const Contained: Story = { ...Default, args: { variant: 'contained' } }

export const Pill: Story = { ...Default, args: { variant: 'pill', size: 'small' } }

export const WithIcons: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label="Settings">
        <Tab value="account" icon={<User />}>Account</Tab>
        <Tab value="billing" icon={<CreditCard />}>Billing</Tab>
        <Tab value="notifications" icon={<Bell />}>Notifications</Tab>
      </TabList>
      <SettingsPanels />
    </Tabs>
  ),
}

// Icon-only tabs need an aria-label so screen readers can name them
export const IconOnly: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label="Settings">
        <Tab value="account" icon={<User />} aria-label="Account" />
        <Tab value="billing" icon={<CreditCard />} aria-label="Billing" />
        <Tab value="notifications" icon={<Bell />} aria-label="Notifications" />
      </TabList>
      <SettingsPanels />
    </Tabs>
  ),
}

export const DisabledTab: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label="Settings">
        <Tab value="account">Account</Tab>
        <Tab value="billing" disabled>
          Billing
        </Tab>
        <Tab value="notifications">Notifications</Tab>
      </TabList>
      <SettingsPanels />
    </Tabs>
  ),
}

// Show Divider and Show Indicator turned off. Contained tabs then sit 8px apart.
export const WithoutLines: Story = {
  args: { variant: 'contained', size: 'small', divider: false, indicator: false },
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label="Settings">
        <Tab value="account">Account</Tab>
        <Tab value="billing">Billing</Tab>
        <Tab value="notifications">Notifications</Tab>
      </TabList>
      <SettingsPanels />
    </Tabs>
  ),
}

// Controlled: the app keeps track of the selected tab (value + onValueChange),
// e.g. to save it or change it from elsewhere
export const Controlled: Story = {
  render: function ControlledTabs(args) {
    const [tab, setTab] = useState('billing')
    return (
      <div style={{ display: 'grid', gap: '1rem' }}>
        <Tabs {...args} defaultValue={undefined} value={tab} onValueChange={setTab}>
          <TabList aria-label="Settings">
            <Tab value="account">Account</Tab>
            <Tab value="billing">Billing</Tab>
            <Tab value="notifications">Notifications</Tab>
          </TabList>
          <SettingsPanels />
        </Tabs>
        <p style={{ margin: 0, fontSize: 'var(--wiii-caption-size)' }}>Selected: {tab}</p>
      </div>
    )
  },
}

// The segmented look from the Figma examples, built from the parts:
// Contained, Small, no lines (so 8px apart), on a gray tray
export const ExampleSegmented: Story = {
  args: { variant: 'contained', size: 'small', divider: false, indicator: false, defaultValue: 'day' },
  render: (args) => (
    <Tabs {...args}>
      <TabList
        aria-label="View"
        style={{
          padding: 'var(--wiii-space-vertical-xs)',
          borderRadius: 'calc(var(--wiii-shape-corner-radius) + var(--wiii-space-vertical-xs))',
          background: 'var(--wiii-surface-subtle)',
        }}
      >
        <Tab value="day">Day</Tab>
        <Tab value="week">Week</Tab>
        <Tab value="month">Month</Tab>
      </TabList>
      <TabPanel value="day">
        <Panel>Today's schedule.</Panel>
      </TabPanel>
      <TabPanel value="week">
        <Panel>This week's schedule.</Panel>
      </TabPanel>
      <TabPanel value="month">
        <Panel>This month's schedule.</Panel>
      </TabPanel>
    </Tabs>
  ),
}

// Every tab needs a panel to point to, even in this grid (they're empty here)
function EmptyPanels() {
  return (
    <>
      <TabPanel value="a" />
      <TabPanel value="b" />
      <TabPanel value="c" />
    </>
  )
}

// Every Figma variant except Hover and Focus (hover over a tab, or press Tab, to see those).
// Closable tabs (Show Close Button in Figma), like open files in an editor.
// Click a tab's ×, or focus a tab and press Delete. Closing the selected tab selects its neighbor.
const files = ['Overview.md', 'Budget.xlsx', 'Roadmap.fig', 'Notes.txt']
export const Closable: Story = {
  args: { variant: 'contained', size: 'medium' },
  render: function ClosableTabs(args) {
    const [open, setOpen] = useState(files)
    const [tab, setTab] = useState(files[0])
    const closeTab = (name: string) => {
      const index = open.indexOf(name)
      const rest = open.filter((f) => f !== name)
      setOpen(rest)
      if (tab === name) setTab(rest[index] ?? rest[index - 1] ?? '')
    }
    return (
      <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
        <Tabs {...args} defaultValue={undefined} value={tab} onValueChange={setTab}>
          <TabList aria-label="Open files">
            {open.map((name) => (
              <Tab key={name} value={name} onClose={() => closeTab(name)}>
                {name}
              </Tab>
            ))}
          </TabList>
          {open.map((name) => (
            <TabPanel key={name} value={name}>
              <Panel>{`Contents of ${name}.`}</Panel>
            </TabPanel>
          ))}
        </Tabs>
        {open.length < files.length && (
          <Button
            variant="outline"
            size="small"
            onClick={() => {
              setOpen(files)
              setTab(files[0])
            }}
          >
            Reset tabs
          </Button>
        )}
      </div>
    )
  },
}

// Every style and size with the close button, including a disabled tab
export const ClosableAllVariants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {(['underline', 'contained', 'pill'] as TabsVariant[]).map((variant) =>
        (['large', 'medium', 'small'] as TabsSize[]).map((size) => (
          <div key={`${variant}-${size}`} style={{ display: 'flex', gap: '3rem', alignItems: 'center' }}>
            <Tabs variant={variant} size={size} defaultValue="a">
              <TabList aria-label={`${variant} ${size} closable`}>
                <Tab value="a" icon={<Circle />} onClose={() => {}}>
                  Tab Label
                </Tab>
                <Tab value="b" icon={<Circle />} onClose={() => {}}>
                  Tab Label
                </Tab>
                <Tab value="c" icon={<Circle />} onClose={() => {}} disabled>
                  Tab Label
                </Tab>
              </TabList>
              <EmptyPanels />
            </Tabs>
            <span style={{ fontSize: 'var(--wiii-caption-size)', color: 'var(--wiii-text-default-secondary)' }}>
              {variant} {size}
            </span>
          </div>
        )),
      )}
    </div>
  ),
}

// Each row: a selected tab, an unselected tab, a disabled tab, then the same as icon-only.
export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {(['underline', 'contained', 'pill'] as TabsVariant[]).map((variant) =>
        (['large', 'medium', 'small'] as TabsSize[]).map((size) => (
          <div key={`${variant}-${size}`} style={{ display: 'flex', gap: '3rem', alignItems: 'center' }}>
            <Tabs variant={variant} size={size} defaultValue="a">
              <TabList aria-label={`${variant} ${size}`}>
                <Tab value="a" icon={<Circle />}>Tab Label</Tab>
                <Tab value="b" icon={<Circle />}>Tab Label</Tab>
                <Tab value="c" icon={<Circle />} disabled>
                  Tab Label
                </Tab>
              </TabList>
              <EmptyPanels />
            </Tabs>
            <Tabs variant={variant} size={size} defaultValue="a">
              <TabList aria-label={`${variant} ${size} icon only`}>
                <Tab value="a" icon={<Circle />} aria-label="Selected" />
                <Tab value="b" icon={<Circle />} aria-label="Unselected" />
                <Tab value="c" icon={<Circle />} aria-label="Disabled" disabled />
              </TabList>
              <EmptyPanels />
            </Tabs>
            <span style={{ fontSize: 'var(--wiii-caption-size)', color: 'var(--wiii-text-default-secondary)' }}>
              {variant} {size}
            </span>
          </div>
        )),
      )}
    </div>
  ),
}
