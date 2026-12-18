import { createContext, useContext, useRef } from 'react'
import type { ComponentPropsWithoutRef, KeyboardEvent, ReactNode } from 'react'
import * as RadixTabs from '@radix-ui/react-tabs'
import { X } from 'lucide-react'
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
  /** Icon before the label, e.g. `<User />` from lucide-react. Matches Show Icon + Icon in Figma. */
  icon?: ReactNode
}

// A tab with a visible label, which can also have a close button…
type LabeledTabProps = BaseTabProps & {
  children: ReactNode
  /** Shows the × after the label (Show Close Button in Figma) and runs when the tab is closed:
   *  by clicking the ×, or pressing Delete while the tab is focused. Remove the tab here,
   *  and if it was the selected one, select another. */
  onClose?: () => void
}

// …or an icon-only tab, which then needs an aria-label for screen readers (no close button, as in Figma)
type IconOnlyTabProps = BaseTabProps & {
  children?: never
  icon: ReactNode
  'aria-label': string
  onClose?: never
}

export type TabProps = LabeledTabProps | IconOnlyTabProps

export function Tab({ icon, children, onClose, className, onKeyDown, disabled, ...rest }: TabProps) {
  const { variant, size } = useContext(TabsStyleContext)
  const tabRef = useRef<HTMLButtonElement>(null)
  const iconOnly = !children
  const closable = Boolean(onClose) && !iconOnly
  const classNames = [styles.tab, styles[variant], styles[size], iconOnly && styles.iconOnly, className]
    .filter(Boolean)
    .join(' ')

  // Close this tab. If it had focus, focus moves to the next tab (or the previous one, if
  // this was the last), as in the W3C tabs pattern. Radix then selects that tab.
  const close = () => {
    const tab = tabRef.current
    if (!tab || !onClose) return
    let next: HTMLElement | undefined
    if (document.activeElement === tab) {
      const tabs = [...(tab.closest('[role="tablist"]')?.querySelectorAll<HTMLElement>('[role="tab"]:not([disabled])') ?? [])]
      const index = tabs.indexOf(tab)
      next = tabs[index + 1] ?? tabs[index - 1]
    }
    onClose()
    if (next) requestAnimationFrame(() => next?.focus())
  }

  return (
    <RadixTabs.Trigger
      {...rest}
      ref={tabRef}
      disabled={disabled}
      className={classNames}
      // Screen readers announce that Delete closes this tab
      aria-keyshortcuts={closable ? 'Delete' : undefined}
      onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(event)
        if (closable && event.key === 'Delete' && !event.defaultPrevented) {
          event.preventDefault()
          close()
        }
      }}
    >
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      {children && <span className={styles.label}>{children}</span>}
      {closable && (
        // The × is for the mouse; keyboard and screen-reader users press Delete. It isn't a
        // button of its own, since a tab is already a button and buttons can't hold buttons.
        <span
          className={styles.close}
          aria-hidden="true"
          // Radix selects a tab when it's pressed; pressing the × only closes it
          onPointerDown={(event) => {
            event.stopPropagation()
            event.preventDefault()
          }}
          onMouseDown={(event) => {
            event.stopPropagation()
            event.preventDefault()
          }}
          onClick={(event) => {
            event.stopPropagation()
            event.preventDefault()
            if (!disabled) close()
          }}
        >
          <X />
        </span>
      )}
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
