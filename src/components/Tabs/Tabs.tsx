import { createContext, useContext } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import * as RadixTabs from '@radix-ui/react-tabs'
import styles from './Tabs.module.css'

// Radix Tabs handles the behavior: which tab is selected, showing the matching panel,
// arrow keys / Home / End between tabs, and telling screen readers what's what.
// This file adds the WIII styles on top.

export type TabsVariant = 'underline' | 'contained' | 'pill'
export type TabsSize = 'large' | 'medium' | 'small'

// Style, Size, Divider and Indicator are set once on <Tabs> and shared with the parts inside it
type TabsStyle = { variant: TabsVariant; size: TabsSize; divider: boolean; indicator: boolean }
const TabsStyleContext = createContext<TabsStyle>({
  variant: 'underline',
  size: 'large',
  divider: true,
  indicator: true,
})

/* ----------------------------------------------------------------
   <Tabs>: the wrapper. Holds which tab is selected.
---------------------------------------------------------------- */
export type TabsProps = ComponentPropsWithoutRef<typeof RadixTabs.Root> & {
  /** Matches Style in Figma. */
  variant?: TabsVariant
  /** Matches Size in Figma. */
  size?: TabsSize
  /** The thin line under the tabs. Matches Show Divider in Figma. Underline and Contained only. */
  divider?: boolean
  /** The thick line under the selected tab. Matches Show Indicator in Figma. Underline and Contained only. */
  indicator?: boolean
}

export function Tabs({ variant = 'underline', size = 'large', divider = true, indicator = true, ...rest }: TabsProps) {
  return (
    <TabsStyleContext.Provider value={{ variant, size, divider, indicator }}>
      <RadixTabs.Root {...rest} />
    </TabsStyleContext.Provider>
  )
}

/* ----------------------------------------------------------------
   <TabList>: the row of tabs
---------------------------------------------------------------- */
export type TabListProps = ComponentPropsWithoutRef<typeof RadixTabs.List>

export function TabList({ className, ...rest }: TabListProps) {
  const { variant, divider, indicator } = useContext(TabsStyleContext)
  // Pills don't have a divider or indicator line
  const hasLines = variant !== 'pill'
  const classNames = [
    styles.list,
    variant === 'pill' && styles.pillList,
    variant === 'contained' && styles.containedList,
    hasLines && divider && styles.withDivider,
    hasLines && indicator && styles.withIndicator,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return <RadixTabs.List {...rest} className={classNames} />
}

/* ----------------------------------------------------------------
   <Tab>: one tab. Its value matches the <TabPanel> it shows.
---------------------------------------------------------------- */
type BaseTabProps = Omit<ComponentPropsWithoutRef<typeof RadixTabs.Trigger>, 'children'> & {
  /** Icon before the label, e.g. <User /> from lucide-react. Matches Show Icon + Icon in Figma. */
  icon?: ReactNode
}

// A tab with a visible label…
type LabeledTabProps = BaseTabProps & { children: ReactNode }

// …or an icon-only tab, which then needs an aria-label for screen readers
type IconOnlyTabProps = BaseTabProps & { children?: never; icon: ReactNode; 'aria-label': string }

export type TabProps = LabeledTabProps | IconOnlyTabProps

export function Tab({ icon, children, className, ...rest }: TabProps) {
  const { variant, size } = useContext(TabsStyleContext)
  const iconOnly = !children
  const classNames = [styles.tab, styles[variant], styles[size], iconOnly && styles.iconOnly, className]
    .filter(Boolean)
    .join(' ')

  return (
    <RadixTabs.Trigger {...rest} className={classNames}>
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      {children && <span className={styles.label}>{children}</span>}
    </RadixTabs.Trigger>
  )
}

/* ----------------------------------------------------------------
   <TabPanel>: the content for one tab. Like Card, it adds no padding;
   the content brings its own.
---------------------------------------------------------------- */
export type TabPanelProps = ComponentPropsWithoutRef<typeof RadixTabs.Content>

export function TabPanel({ className, ...rest }: TabPanelProps) {
  return <RadixTabs.Content {...rest} className={[styles.panel, className].filter(Boolean).join(' ')} />
}
