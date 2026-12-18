import { createContext, useCallback, useContext, useId, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import * as RadixMenu from '@radix-ui/react-dropdown-menu'
import { Check, ChevronDown } from 'lucide-react'
import { AlertCircleFilled } from '../icons/AlertCircleFilled'
import { Chip } from '../Chip/Chip'
import { SupportingText } from '../SupportingText/SupportingText'
import list from '../OptionList/OptionList.module.css'
import { useInputType, useLocalModes } from '../OptionList/hooks'
import select from '../Select/Select.module.css'
import field from '../TextInput/TextInput.module.css'
import styles from './MultiSelect.module.css'

// Like Select, but you can tick several options. Radix Select only allows one choice,
// so this is built on Radix Dropdown Menu (the same piece Menu uses) with checkbox items.
// Radix handles opening and closing, arrow keys, typing to jump, Escape, clicks outside,
// and returning focus to the field. The list stays open while you tick items.
// The field reuses Text Input's and Select's styles, so the three always look alike,
// and the list uses the Option List styles.

export type MultiSelectVariant = 'filled' | 'outlined'
export type MultiSelectSize = 'xlarge' | 'large' | 'medium' | 'small'

// The list's item size follows the field's size, like in Figma
const itemSize = { xlarge: 'large', large: 'large', medium: 'medium', small: 'small' } as const

// The chosen values and a way to tick or untick one, shared with every item
const MultiSelectContext = createContext<{
  chosen: string[]
  toggle: (value: string, checked: boolean) => void
}>({ chosen: [], toggle: () => {} })

/** "1 Item", "3 Items": the chip's text. Pass formatCount to change it (e.g. for another language). */
const defaultFormatCount = (count: number) => `${count} ${count === 1 ? 'Item' : 'Items'}`

type BaseProps = Omit<ComponentPropsWithoutRef<typeof RadixMenu.Root>, 'children' | 'dir'> & {
  /** The options: `<MultiSelectItem>`, `<MultiSelectGroup>` and `<MultiSelectDivider>`. */
  children: ReactNode
  /** The chosen values, if you keep track of them yourself. Use with onValueChange. */
  value?: string[]
  /** The values chosen at first, if the field keeps track of them itself. */
  defaultValue?: string[]
  /** Runs with the new list of values whenever an option is ticked, unticked, or the chip's × clears them. */
  onValueChange?: (value: string[]) => void
  /** Shown until something is chosen. Matches Placeholder text in Figma. */
  placeholder?: ReactNode
  /** Filled: underline only. Outlined: a box. Matches Style in Figma. */
  variant?: MultiSelectVariant
  /** XLarge puts the label inside the field; the others put it above. Matches Size in Figma. */
  size?: MultiSelectSize
  /** Helper text under the field. Matches Supporting Text in Figma. */
  supportingText?: ReactNode
  /** Error message under the field. Turns the field red and adds the alert icon. Matches State=Error in Figma. */
  error?: ReactNode
  disabled?: boolean
  /** Sends each chosen value with a form under this name, like checkboxes that share a name. */
  name?: string
  /** The chip's text for a number of choices. Defaults to "1 Item", "3 Items". */
  formatCount?: (count: number) => string
  /** What screen readers announce for the chip's ×. */
  clearLabel?: string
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

export type MultiSelectProps = LabeledProps | UnlabeledProps

export function MultiSelect({
  label,
  placeholder = 'Select options',
  variant = 'filled',
  size = 'xlarge',
  supportingText,
  error,
  disabled = false,
  value,
  defaultValue,
  onValueChange,
  name,
  formatCount = defaultFormatCount,
  clearLabel = 'Clear all choices',
  children,
  id,
  className,
  'aria-label': ariaLabel,
  onOpenChange,
  ...rest
}: MultiSelectProps) {
  const input = useInputType()
  const { modes, read, registerTrigger } = useLocalModes()
  useLayoutEffect(read, [read])

  // The chosen values. If value is passed in, that's the source of truth;
  // otherwise the field keeps its own list, starting from defaultValue.
  const [ownValue, setOwnValue] = useState<string[]>(defaultValue ?? [])
  const chosen = value ?? ownValue
  const setChosen = (next: string[]) => {
    if (value === undefined) setOwnValue(next)
    onValueChange?.(next)
  }
  const toggle = (item: string, checked: boolean) =>
    setChosen(checked ? [...chosen.filter((v) => v !== item), item] : chosen.filter((v) => v !== item))

  // Keep hold of the field's button, for the label and the chip's ×
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const setTrigger = useCallback(
    (element: HTMLButtonElement | null) => {
      triggerRef.current = element
      registerTrigger(element)
    },
    [registerTrigger],
  )

  const autoId = useId()
  const triggerId = id ?? autoId
  const labelId = `${triggerId}-label`
  const valueId = `${triggerId}-value`
  const messageId = `${triggerId}-message`

  const message = error || supportingText
  const messageTone = disabled ? 'disabled' : error ? 'error' : 'neutral'
  const count = chosen.length
  const countText = formatCount(count)

  // The × clears every choice. The chip then disappears, so focus goes back to the field.
  const clear = () => {
    setChosen([])
    triggerRef.current?.focus()
  }

  const classNames = [
    field.textInput,
    field[variant],
    field[size],
    select.select,
    select[variant],
    styles[size],
    count > 0 && styles.chosen,
    error && field.error,
    error && select.error,
    disabled && field.disabled,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classNames}>
      {label ? (
        // Clicking the label moves focus to the field without opening the list, like Select
        <label
          id={labelId}
          htmlFor={triggerId}
          className={[field.label, select.label].join(' ')}
          onClick={(event) => {
            event.preventDefault()
            triggerRef.current?.focus()
          }}
        >
          {label}
        </label>
      ) : (
        <span id={labelId} hidden>
          {ariaLabel}
        </span>
      )}

      {/* What screen readers hear after the label: "3 Items" or the placeholder */}
      <span id={valueId} hidden>
        {count > 0 ? countText : placeholder}
      </span>

      {/* The field. Its button fills it; the chip sits on top, beside the button rather than
          inside it, because a button can't hold another button (the chip's ×). */}
      <div className={[field.field, styles.field].join(' ')}>
        <MultiSelectContext.Provider value={{ chosen, toggle }}>
          <RadixMenu.Root
            {...rest}
            onOpenChange={(open) => {
              if (open) read()
              onOpenChange?.(open)
            }}
          >
            <RadixMenu.Trigger
              ref={setTrigger}
              id={triggerId}
              disabled={disabled}
              aria-labelledby={`${labelId} ${valueId}`}
              aria-invalid={error ? true : undefined}
              aria-describedby={message ? messageId : undefined}
              className={[select.trigger, styles.trigger].join(' ')}
            >
              {/* The placeholder, or empty space where the chip sits */}
              <span className={select.value} aria-hidden="true">
                {count === 0 && placeholder}
              </span>
              {error && <AlertCircleFilled className={select.alertIcon} />}
              <span className={select.chevron} aria-hidden="true">
                <ChevronDown />
              </span>
            </RadixMenu.Trigger>
            <RadixMenu.Portal>
              <RadixMenu.Content
                side="bottom"
                align="start"
                collisionPadding={8}
                aria-labelledby={labelId}
                data-surface={modes.surface}
                data-roundness={modes.roundness}
                data-input={input}
                className={[list.panel, list[itemSize[size]], styles.content, styles[variant]].join(' ')}
              >
                {children}
              </RadixMenu.Content>
            </RadixMenu.Portal>
          </RadixMenu.Root>
        </MultiSelectContext.Provider>

        {count > 0 && (
          <span className={styles.chips}>
            <Chip
              size="medium"
              shape="inherit"
              className={disabled ? styles.chipDisabled : undefined}
              onDismiss={disabled ? undefined : clear}
              dismissLabel={clearLabel}
            >
              {countText}
            </Chip>
          </span>
        )}
      </div>

      {/* Sends the choices with a form */}
      {name && chosen.map((item) => <input key={item} type="hidden" name={name} value={item} disabled={disabled} />)}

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
export type MultiSelectItemProps = Omit<
  ComponentPropsWithoutRef<typeof RadixMenu.CheckboxItem>,
  'children' | 'checked' | 'onCheckedChange' | 'value'
> & {
  /** What's added to the field's value when this option is ticked. */
  value: string
  /** The option's text. */
  children: ReactNode
  /** A smaller second line. Matches Line 2 in Figma. */
  description?: ReactNode
}

/** One option, with a checkbox on the left (Option Item Decoration, Type = Checkbox). Ticking it keeps the list open. */
export function MultiSelectItem({ value, children, description, className, onSelect, ...rest }: MultiSelectItemProps) {
  const { chosen, toggle } = useContext(MultiSelectContext)
  return (
    <RadixMenu.CheckboxItem
      {...rest}
      checked={chosen.includes(value)}
      onCheckedChange={(checked) => toggle(value, checked === true)}
      onSelect={(event) => {
        // A menu closes after each choice; this list stays open so you can tick several
        event.preventDefault()
        onSelect?.(event)
      }}
      className={[list.item, styles.item, className].filter(Boolean).join(' ')}
    >
      <span className={styles.checkbox} aria-hidden="true">
        <span className={styles.box}>
          <Check />
        </span>
      </span>
      <span className={list.itemText}>
        <span>{children}</span>
        {description && <span className={list.description}>{description}</span>}
      </span>
    </RadixMenu.CheckboxItem>
  )
}

export type MultiSelectGroupProps = ComponentPropsWithoutRef<typeof RadixMenu.Group> & {
  /** The small gray heading above the group. Matches Group Label in Figma. */
  label?: ReactNode
}

/** A set of related options, with an optional heading */
export function MultiSelectGroup({ label, children, ...rest }: MultiSelectGroupProps) {
  return (
    <RadixMenu.Group {...rest}>
      {label && <RadixMenu.Label className={list.groupLabel}>{label}</RadixMenu.Label>}
      {children}
    </RadixMenu.Group>
  )
}

/** A line between groups. Matches Option List Divider in Figma. */
export function MultiSelectDivider() {
  return <RadixMenu.Separator className={list.divider} />
}
