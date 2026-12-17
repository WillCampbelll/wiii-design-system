import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import * as RadixMenu from '@radix-ui/react-dropdown-menu'
import { ChevronDown, ChevronRight, EllipsisVertical } from 'lucide-react'
import { Button } from '../Button/Button'
import type { ButtonVariant } from '../Button/Button'
import list from '../OptionList/OptionList.module.css'
import styles from './Menu.module.css'

// Radix Dropdown Menu handles the behavior: opening and closing, arrow keys and
// typing to jump between items, Escape, clicks outside, returning focus to the
// trigger, submenus, and placing the panel on screen. This file adds the WIII look.

export type MenuSize = 'large' | 'medium' | 'small'
export type MenuAlign = 'start' | 'end'
/** Padding inside the panel, matching Spacing in Figma */
export type MenuSpacing = 'none' | '4px' | '8px' | '16px'

const spacingClass: Record<MenuSpacing, string> = {
  none: list.spacingNone,
  '4px': list.spacing4,
  '8px': list.spacing8,
  '16px': list.spacing16,
}

// Size is set once on <Menu> and shared with the trigger and every item.
// input says whether the person is using the keyboard or a mouse (see useInputType).
// modes are the local modes around the trigger, passed on to the panels (see useLocalModes).
// registerTrigger lets the menu find its trigger button.
type LocalModes = { surface?: string; roundness?: string }
const MenuContext = createContext<{
  size: MenuSize
  input: InputType
  modes: LocalModes
  panelClass: string
  registerTrigger: (element: HTMLElement | null) => void
}>({ size: 'large', input: 'pointer', modes: {}, panelClass: '', registerTrigger: () => {} })

// The panel is drawn at the end of the page (a "portal"), so it can float above everything.
// That takes it out of any <Surface> or data-roundness area the trigger sits in, so the menu
// copies the nearest Surface and Roundness modes from around the trigger onto the panel.
// That way the panel's Surface/Default matches the background it opened over.
function useLocalModes() {
  const triggerRef = useRef<HTMLElement | null>(null)
  const [modes, setModes] = useState<LocalModes>({})
  const read = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    setModes({
      surface: trigger.closest('[data-surface]')?.getAttribute('data-surface') ?? undefined,
      roundness: trigger.closest('[data-roundness]')?.getAttribute('data-roundness') ?? undefined,
    })
  }, [])
  const registerTrigger = useCallback((element: HTMLElement | null) => {
    triggerRef.current = element
  }, [])
  return { modes, read, registerTrigger }
}

type InputType = 'keyboard' | 'pointer'

// Radix moves focus to whichever item the mouse is over, so the browser can't tell
// keyboard focus from mouse hover on its own. This keeps track of the last input used,
// so the items can show Figma's Focus look (keyboard) or Hover look (mouse).
function useInputType(): InputType {
  const [input, setInput] = useState<InputType>('pointer')
  useEffect(() => {
    const keyboard = () => setInput('keyboard')
    const pointer = () => setInput('pointer')
    window.addEventListener('keydown', keyboard, true)
    window.addEventListener('pointerdown', pointer, true)
    window.addEventListener('pointermove', pointer, true)
    return () => {
      window.removeEventListener('keydown', keyboard, true)
      window.removeEventListener('pointerdown', pointer, true)
      window.removeEventListener('pointermove', pointer, true)
    }
  }, [])
  return input
}

// The combo button tells the menu how far left to line the panel up (see MenuComboButton)
const AlignOffsetContext = createContext<(offset: number) => void>(() => {})

/* ----------------------------------------------------------------
   <Menu>: the trigger plus the panel
---------------------------------------------------------------- */
export type MenuProps = Omit<ComponentPropsWithoutRef<typeof RadixMenu.Root>, 'children'> & {
  /** The button that opens the menu: <MenuButton>, <MenuIconButton> or <MenuComboButton>. */
  trigger: ReactNode
  /** The menu's contents: items, groups, dividers, submenus. */
  children: ReactNode
  /** Matches Size in Figma. Sets the trigger and item sizes. */
  size?: MenuSize
  /** Line the panel up with the trigger's left or right edge. Matches Menu Position in Figma. */
  align?: MenuAlign
  /** Padding inside the panel (Spacing in Figma), with any size. Leave it out for the default:
   *  4px above and below, and Shape/Panel Padding at the sides (0 on Square, 8px on Round and Circular). */
  spacing?: MenuSpacing
}

export function Menu({ trigger, children, size = 'large', align = 'start', spacing, onOpenChange, ...rest }: MenuProps) {
  const [alignOffset, setAlignOffset] = useState(0)
  const input = useInputType()
  const { modes, read, registerTrigger } = useLocalModes()
  // The panel's classes, shared with any submenus so they match
  const panelClass = [list.panel, list[size], styles.panel, spacing && spacingClass[spacing]].filter(Boolean).join(' ')

  // Read the modes once the trigger is on the page (for menus that start open)…
  useLayoutEffect(read, [read])

  return (
    <MenuContext.Provider value={{ size, input, modes, panelClass, registerTrigger }}>
      <AlignOffsetContext.Provider value={setAlignOffset}>
        <RadixMenu.Root
          {...rest}
          onOpenChange={(open) => {
            // …and again each time it opens, in case it has moved
            if (open) read()
            onOpenChange?.(open)
          }}
        >
          {trigger}
          <RadixMenu.Portal>
            <RadixMenu.Content
              align={align}
              alignOffset={align === 'start' ? alignOffset : 0}
              collisionPadding={8}
              data-surface={modes.surface}
              data-roundness={modes.roundness}
              data-input={input}
              className={panelClass}
            >
              {children}
            </RadixMenu.Content>
          </RadixMenu.Portal>
        </RadixMenu.Root>
      </AlignOffsetContext.Provider>
    </MenuContext.Provider>
  )
}

/* ----------------------------------------------------------------
   Triggers
---------------------------------------------------------------- */
export type MenuButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'children'> & {
  children: ReactNode
  /** Any Button style. Figma uses Primary. */
  variant?: ButtonVariant
}

/** Type = Button: a Button with an arrow that flips when the menu is open */
export function MenuButton({ variant = 'primary', className, ...rest }: MenuButtonProps) {
  const { size, registerTrigger } = useContext(MenuContext)
  return (
    <RadixMenu.Trigger asChild ref={registerTrigger}>
      <Button
        {...rest}
        variant={variant}
        size={size}
        iconRight={<ChevronDown className={styles.chevron} />}
        className={[styles.trigger, className].filter(Boolean).join(' ')}
      />
    </RadixMenu.Trigger>
  )
}

export type MenuIconButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'children'> & {
  /** Describes the menu for screen readers, e.g. "More actions". */
  'aria-label': string
  /** Defaults to the vertical "more" dots. */
  icon?: ReactNode
}

/** Type = Icon Button: a Ghost icon button that takes the panel's color (Surface/Default) while open */
export function MenuIconButton({ icon = <EllipsisVertical />, className, ...rest }: MenuIconButtonProps) {
  const { size, registerTrigger } = useContext(MenuContext)
  return (
    <RadixMenu.Trigger asChild ref={registerTrigger}>
      <Button
        {...rest}
        variant="ghost"
        size={size}
        iconLeft={icon}
        className={[styles.iconTrigger, className].filter(Boolean).join(' ')}
      />
    </RadixMenu.Trigger>
  )
}

export type MenuComboButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'children'> & {
  /** The main button's label. Clicking it runs onClick; the arrow opens the menu. */
  children: ReactNode
  /** Any Button style. Figma uses Primary. */
  variant?: ButtonVariant
  /** Names the arrow button for screen readers. */
  menuLabel?: string
}

/** Type = Combo Button: a main action, plus an arrow button that opens the menu */
export function MenuComboButton({
  variant = 'primary',
  menuLabel = 'More options',
  className,
  ...rest
}: MenuComboButtonProps) {
  const { size, registerTrigger } = useContext(MenuContext)
  const setAlignOffset = useContext(AlignOffsetContext)
  const comboRef = useRef<HTMLSpanElement>(null)

  // The panel is attached to the arrow button, but Figma lines it up with the left edge
  // of the whole combo. Measure the main button and shift the panel left by that much.
  useLayoutEffect(() => {
    const main = comboRef.current?.firstElementChild as HTMLElement | null
    if (!main) return
    const update = () => setAlignOffset(-(main.offsetWidth + 1))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(main)
    return () => observer.disconnect()
  }, [setAlignOffset])

  return (
    <span ref={comboRef} className={[styles.combo, className].filter(Boolean).join(' ')}>
      <Button {...rest} variant={variant} size={size} />
      <RadixMenu.Trigger asChild ref={registerTrigger}>
        <Button
          variant={variant}
          size={size}
          aria-label={menuLabel}
          iconLeft={<ChevronDown className={styles.chevron} />}
          className={styles.trigger}
        />
      </RadixMenu.Trigger>
    </span>
  )
}

/* ----------------------------------------------------------------
   Contents
---------------------------------------------------------------- */
type ItemContentProps = {
  /** Icon on the left (Option Item Decoration, Type = Icon). */
  icon?: ReactNode
  /** Leaves an icon-sized space on the left, so the text lines up with items that have icons
   *  (Option Item Decoration, Type = Blank). */
  inset?: boolean
  /** A smaller second line. Matches Line 2 in Figma. */
  description?: ReactNode
  children: ReactNode
}

function ItemContent({ icon, description, children }: ItemContentProps) {
  return (
    <>
      {icon && (
        <span className={list.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={list.itemText}>
        <span>{children}</span>
        {description && <span className={list.description}>{description}</span>}
      </span>
    </>
  )
}

export type MenuItemProps = Omit<ComponentPropsWithoutRef<typeof RadixMenu.Item>, 'children'> &
  ItemContentProps & {
    /** Danger turns the item red, e.g. "Delete". Matches Type in Figma. */
    variant?: 'default' | 'danger'
    /** Text on the right, like a keyboard shortcut (Option Item Decoration, Type = Text). */
    shortcut?: ReactNode
  }

/** One action. Use onSelect to run it; the menu closes afterwards. */
export function MenuItem({
  icon,
  inset,
  description,
  children,
  variant = 'default',
  shortcut,
  className,
  ...rest
}: MenuItemProps) {
  const { size } = useContext(MenuContext)
  return (
    <RadixMenu.Item
      {...rest}
      className={[list.item, list[size], variant === 'danger' && list.danger, inset && !icon && list.inset, className]
        .filter(Boolean)
        .join(' ')}
    >
      <ItemContent icon={icon} description={description}>
        {children}
      </ItemContent>
      {shortcut && <span className={list.shortcut}>{shortcut}</span>}
    </RadixMenu.Item>
  )
}

export type MenuGroupProps = ComponentPropsWithoutRef<typeof RadixMenu.Group> & {
  /** The small gray heading above the group. Matches Group Label in Figma. */
  label?: ReactNode
}

/** A set of related items, with an optional heading */
export function MenuGroup({ label, children, ...rest }: MenuGroupProps) {
  return (
    <RadixMenu.Group {...rest}>
      {label && <RadixMenu.Label className={list.groupLabel}>{label}</RadixMenu.Label>}
      {children}
    </RadixMenu.Group>
  )
}

/** A line between groups. Matches Option List Divider in Figma. */
export function MenuDivider() {
  return <RadixMenu.Separator className={list.divider} />
}

export type MenuSubProps = Omit<ComponentPropsWithoutRef<typeof RadixMenu.Sub>, 'children'> &
  ItemContentProps & {
    /** The submenu's items. */
    items: ReactNode
    disabled?: boolean
  }

/** An item that opens another menu to the side */
export function MenuSub({ icon, inset, description, children, items, disabled, ...rest }: MenuSubProps) {
  const { size, input, modes, panelClass } = useContext(MenuContext)
  return (
    <RadixMenu.Sub {...rest}>
      <RadixMenu.SubTrigger
        disabled={disabled}
        className={[list.item, list[size], inset && !icon && list.inset].filter(Boolean).join(' ')}
      >
        <ItemContent icon={icon} description={description}>
          {children}
        </ItemContent>
        <span className={list.icon} aria-hidden="true">
          <ChevronRight />
        </span>
      </RadixMenu.SubTrigger>
      <RadixMenu.Portal>
        <RadixMenu.SubContent
          collisionPadding={8}
          data-surface={modes.surface}
          data-roundness={modes.roundness}
          data-input={input}
          className={panelClass}
        >
          {items}
        </RadixMenu.SubContent>
      </RadixMenu.Portal>
    </RadixMenu.Sub>
  )
}
