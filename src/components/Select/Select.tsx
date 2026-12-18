import { useCallback, useId, useLayoutEffect, useRef } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import * as RadixSelect from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { AlertCircleFilled } from '../icons/AlertCircleFilled'
import { SupportingText } from '../SupportingText/SupportingText'
import list from '../OptionList/OptionList.module.css'
import { useInputType, useLocalModes } from '../OptionList/hooks'
import field from '../TextInput/TextInput.module.css'
import styles from './Select.module.css'

// Radix Select handles the behavior: opening and closing, arrow keys, typing to jump
// ("b" → Blueberry), Escape, returning focus to the field, telling screen readers what's
// chosen, and a hidden native <select> so the choice is sent with a form.
// The field reuses Text Input's styles, so the two always look alike, and the list
// uses the Option List styles.

export type SelectVariant = 'filled' | 'outlined'
export type SelectSize = 'xlarge' | 'large' | 'medium' | 'small'

// The list's item size follows the field's size, like in Figma
const itemSize = { xlarge: 'large', large: 'large', medium: 'medium', small: 'small' } as const

type BaseProps = Omit<ComponentPropsWithoutRef<typeof RadixSelect.Root>, 'children' | 'dir'> & {
  /** The options: `<SelectItem>`, `<SelectGroup>` and `<SelectDivider>`. */
  children: ReactNode
  /** Shown until something is chosen. Matches Placeholder text in Figma. */
  placeholder?: ReactNode
  /** Filled: underline only. Outlined: a box. Matches Style in Figma. */
  variant?: SelectVariant
  /** XLarge puts the label inside the field; the others put it above. Matches Size in Figma. */
  size?: SelectSize
  /** Helper text under the field. Matches Supporting Text in Figma. */
  supportingText?: ReactNode
  /** Error message under the field. Turns the field red and adds the alert icon. Matches State=Error in Figma. */
  error?: ReactNode
  id?: string
  className?: string
}

// A field with a visible label…
type LabeledProps = BaseProps & {
  /** Matches Label in Figma. */
  label: ReactNode
  'aria-label'?: string
}

// …or without one, which then needs an aria-label for screen readers
type UnlabeledProps = BaseProps & {
  label?: never
  'aria-label': string
}

export type SelectProps = LabeledProps | UnlabeledProps

export function Select({
  label,
  placeholder = 'Select an option',
  variant = 'filled',
  size = 'xlarge',
  supportingText,
  error,
  children,
  id,
  className,
  'aria-label': ariaLabel,
  onOpenChange,
  ...rest
}: SelectProps) {
  const input = useInputType()
  const { modes, read, registerTrigger } = useLocalModes()
  useLayoutEffect(read, [read])

  // Keep hold of the field's button, for the label below
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const setTrigger = useCallback(
    (element: HTMLButtonElement | null) => {
      triggerRef.current = element
      registerTrigger(element)
    },
    [registerTrigger],
  )

  // Connects the <label> and the message underneath to the field, like Text Input
  const autoId = useId()
  const triggerId = id ?? autoId
  const messageId = `${triggerId}-message`

  const message = error || supportingText
  const messageTone = rest.disabled ? 'disabled' : error ? 'error' : 'neutral'

  const classNames = [
    field.textInput,
    field[variant],
    field[size],
    styles.select,
    styles[variant],
    error && field.error,
    error && styles.error,
    rest.disabled && field.disabled,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classNames}>
      {label && (
        // Clicking the label moves focus to the field without opening the list, like a native <select>.
        // (On its own, a label "clicks" its button, which would open the list.)
        <label
          htmlFor={triggerId}
          className={[field.label, styles.label].join(' ')}
          onClick={(event) => {
            event.preventDefault()
            triggerRef.current?.focus()
          }}
        >
          {label}
        </label>
      )}
      <RadixSelect.Root
        {...rest}
        onOpenChange={(open) => {
          if (open) read()
          onOpenChange?.(open)
        }}
      >
        <RadixSelect.Trigger
          ref={setTrigger}
          id={triggerId}
          aria-label={ariaLabel}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={[field.field, styles.trigger].join(' ')}
        >
          <span className={styles.value}>
            <RadixSelect.Value placeholder={placeholder} />
          </span>
          {error && <AlertCircleFilled className={styles.alertIcon} />}
          <RadixSelect.Icon className={styles.chevron}>
            <ChevronDown />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>
        <RadixSelect.Portal>
          <RadixSelect.Content
            position="popper"
            side="bottom"
            align="start"
            collisionPadding={8}
            data-surface={modes.surface}
            data-roundness={modes.roundness}
            data-input={input}
            className={[list.panel, list[itemSize[size]], styles.content, styles[variant]].filter(Boolean).join(' ')}
          >
            <RadixSelect.Viewport className={styles.viewport}>{children}</RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
      {message && (
        // icon={false}: the alert icon sits inside the field, not by the message
        <SupportingText id={messageId} tone={messageTone} icon={false} className={field.message}>
          {message}
        </SupportingText>
      )}
    </div>
  )
}

/* ----------------------------------------------------------------
   Contents
---------------------------------------------------------------- */
export type SelectItemProps = Omit<ComponentPropsWithoutRef<typeof RadixSelect.Item>, 'children'> & {
  /** The option's text. It's also what the field shows once it's chosen. */
  children: ReactNode
}

/** One option. The chosen one gets a check. */
export function SelectItem({ children, className, ...rest }: SelectItemProps) {
  return (
    <RadixSelect.Item {...rest} className={[list.item, styles.item, className].filter(Boolean).join(' ')}>
      <span className={list.itemText}>
        <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
      </span>
      <RadixSelect.ItemIndicator className={[list.icon, list.check].join(' ')}>
        <Check />
      </RadixSelect.ItemIndicator>
    </RadixSelect.Item>
  )
}

export type SelectGroupProps = ComponentPropsWithoutRef<typeof RadixSelect.Group> & {
  /** The small gray heading above the group. Matches Group Label in Figma. */
  label?: ReactNode
}

/** A set of related options, with an optional heading */
export function SelectGroup({ label, children, ...rest }: SelectGroupProps) {
  return (
    <RadixSelect.Group {...rest}>
      {label && <RadixSelect.Label className={[list.groupLabel, styles.groupLabel].join(' ')}>{label}</RadixSelect.Label>}
      {children}
    </RadixSelect.Group>
  )
}

/** A line between groups. Matches Option List Divider in Figma. */
export function SelectDivider() {
  return <RadixSelect.Separator className={list.divider} />
}
