import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { Check, ChevronDown, X } from 'lucide-react'
import { AlertCircleFilled } from '../icons/AlertCircleFilled'
import { Chip } from '../Chip/Chip'
import { SupportingText } from '../SupportingText/SupportingText'
import multi from '../MultiSelect/MultiSelect.module.css'
import list from '../OptionList/OptionList.module.css'
import { useInputType, useLocalModes } from '../OptionList/hooks'
import select from '../Select/Select.module.css'
import field from '../TextInput/TextInput.module.css'
import styles from './Combobox.module.css'

// A text box that filters a list of options as you type.
// Radix has no combobox, so the behavior here follows the W3C combobox pattern
// (https://www.w3.org/WAI/ARIA/apg/patterns/combobox/): focus stays in the text box,
// the arrow keys move a highlight through the list, and screen readers follow the
// highlight through aria-activedescendant. Radix Popover only places the list on screen
// and closes it on clicks outside.
//
// Two components, matching the two Figma sets:
//   <Combobox>       Combobox - Single: pick one; a × clears it
//   <MultiCombobox>  Combobox - Multi: tick several; a chip counts them, its × clears them

export type ComboboxVariant = 'filled' | 'outlined'
export type ComboboxSize = 'xlarge' | 'large' | 'medium' | 'small'

/** One option in the list */
export type ComboboxOption = {
  /** What the field's value holds when this option is chosen. */
  value: string
  /** The option's text. It's also what typing is matched against. */
  label: string
  /** A smaller second line. Matches Line 2 in Figma. */
  description?: ReactNode
  disabled?: boolean
  /** Options with the same group sit together under that Group Label, with dividers between groups. */
  group?: string
}

// The list's item size follows the field's size, like Select
const itemSize = { xlarge: 'large', large: 'large', medium: 'medium', small: 'small' } as const

/** The default match: the option's text contains what's typed, ignoring capitals ("ber" finds Blueberry). */
const defaultFilter = (option: ComboboxOption, query: string) =>
  option.label.toLowerCase().includes(query.trim().toLowerCase())

const defaultFormatCount = (count: number) => `${count} ${count === 1 ? 'Item' : 'Items'}`

/* ----------------------------------------------------------------
   Props shared by both components
---------------------------------------------------------------- */
type SharedProps = {
  /** The options to choose from. */
  options: ComboboxOption[]
  /** Shown in the empty text box. Matches Placeholder Text in Figma. */
  placeholder?: string
  /** Filled: underline only. Outlined: a box. Matches Style in Figma. */
  variant?: ComboboxVariant
  /** XLarge puts the label inside the field; the others put it above. Matches Size in Figma. */
  size?: ComboboxSize
  /** Helper text under the field. Matches Supporting Text in Figma. */
  supportingText?: ReactNode
  /** Error message under the field. Turns the field red and adds the alert icon. Matches State=Error in Figma. */
  error?: ReactNode
  disabled?: boolean
  /** Sends the chosen value(s) with a form under this name. */
  name?: string
  /** Decides whether an option matches what's typed. Defaults to "the text contains it". */
  filter?: (option: ComboboxOption, query: string) => boolean
  /** Shown in the list when nothing matches. */
  emptyText?: ReactNode
  /** Opens the list as soon as the field appears (mostly for Storybook). */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  id?: string
  className?: string
}

// A field with a visible label…
type Labeled = { /** Matches Label in Figma. */ label: ReactNode; 'aria-label'?: string }
// …or without one, which then needs an aria-label for screen readers
type Unlabeled = { label?: never; 'aria-label': string }

export type ComboboxProps = SharedProps &
  (Labeled | Unlabeled) & {
    /** The chosen value (null for none), if you keep track of it yourself. Use with onValueChange. */
    value?: string | null
    /** The value chosen at first, if the field keeps track of it itself. */
    defaultValue?: string | null
    /** Runs with the new value when an option is picked, or null when the × clears it. */
    onValueChange?: (value: string | null) => void
    /** What screen readers announce for the ×. */
    clearLabel?: string
  }

export type MultiComboboxProps = SharedProps &
  (Labeled | Unlabeled) & {
    /** The chosen values, if you keep track of them yourself. Use with onValueChange. */
    value?: string[]
    /** The values chosen at first, if the field keeps track of them itself. */
    defaultValue?: string[]
    /** Runs with the new list of values whenever an option is ticked, unticked, or the chip's × clears them. */
    onValueChange?: (value: string[]) => void
    /** The chip's text while the field isn't being typed in. Defaults to "1 Item", "3 Items". */
    formatCount?: (count: number) => string
    /** What screen readers announce for the chip's ×. */
    clearLabel?: string
  }

/** Combobox - Single: type to find an option, pick one. A × clears it. */
export function Combobox({ value, defaultValue, onValueChange, clearLabel = 'Clear choice', ...rest }: ComboboxProps) {
  const [ownValue, setOwnValue] = useState<string | null>(defaultValue ?? null)
  const current = value !== undefined ? value : ownValue
  const chosen = useMemo(() => (current == null ? [] : [current]), [current])
  return (
    <ComboboxField
      {...rest}
      multiple={false}
      chosen={chosen}
      clearLabel={clearLabel}
      onChosenChange={(next) => {
        const single = next[0] ?? null
        if (value === undefined) setOwnValue(single)
        onValueChange?.(single)
      }}
    />
  )
}

/** Combobox - Multi: type to find options, tick several. A chip counts them; its × clears them. */
export function MultiCombobox({
  value,
  defaultValue,
  onValueChange,
  clearLabel = 'Clear all choices',
  ...rest
}: MultiComboboxProps) {
  const [ownValue, setOwnValue] = useState<string[]>(defaultValue ?? [])
  const chosen = value ?? ownValue
  return (
    <ComboboxField
      {...rest}
      multiple
      chosen={chosen}
      clearLabel={clearLabel}
      onChosenChange={(next) => {
        if (value === undefined) setOwnValue(next)
        onValueChange?.(next)
      }}
    />
  )
}

/* ----------------------------------------------------------------
   The shared field
---------------------------------------------------------------- */
type FieldProps = SharedProps & {
  label?: ReactNode
  'aria-label'?: string
  multiple: boolean
  chosen: string[]
  onChosenChange: (next: string[]) => void
  clearLabel: string
  formatCount?: (count: number) => string
}

function ComboboxField({
  options,
  label,
  'aria-label': ariaLabel,
  placeholder,
  variant = 'filled',
  size = 'xlarge',
  supportingText,
  error,
  disabled = false,
  name,
  filter = defaultFilter,
  emptyText = 'No matches',
  defaultOpen = false,
  onOpenChange,
  id,
  className,
  multiple,
  chosen,
  onChosenChange,
  clearLabel,
  formatCount = defaultFormatCount,
}: FieldProps) {
  const input = useInputType()
  const { modes, read, registerTrigger } = useLocalModes()

  const autoId = useId()
  const inputId = id ?? autoId
  const labelId = `${inputId}-label`
  const listId = `${inputId}-list`
  const messageId = `${inputId}-message`
  const optionId = (value: string) => `${inputId}-option-${options.findIndex((o) => o.value === value)}`

  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fieldRef = useRef<HTMLDivElement | null>(null)
  const setField = useCallback(
    (element: HTMLDivElement | null) => {
      fieldRef.current = element
      registerTrigger(element)
    },
    [registerTrigger],
  )

  const chosenLabel = multiple ? '' : (options.find((o) => o.value === chosen[0])?.label ?? '')

  // What's typed. null means "not typing": the text box then shows the chosen option (Single)
  // or stays empty (Multi), and the list shows every option.
  const [query, setQuery] = useState<string | null>(null)
  const [open, setOpenState] = useState(defaultOpen)
  // The highlighted option (by value), which Enter picks
  const [active, setActive] = useState<string | null>(() => (defaultOpen && !multiple ? (chosen[0] ?? null) : null))
  // Focus anywhere in the field (the text box or a × button)
  const [focused, setFocused] = useState(false)

  const setOpen = (next: boolean) => {
    if (next === open) return
    if (next) read()
    setOpenState(next)
    onOpenChange?.(next)
  }
  useLayoutEffect(read, [read])

  // The options that match what's typed, in their original order
  const visible = useMemo(
    () => (query ? options.filter((o) => filter(o, query)) : options),
    [options, filter, query],
  )
  const enabled = visible.filter((o) => !o.disabled)

  // Keep the highlighted option in view while moving through the list with the keyboard
  useEffect(() => {
    if (!open || active == null) return
    document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' })
    // optionId only depends on options and inputId
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active])

  /* ---- Actions ---- */
  const openList = (highlight: 'chosen' | 'first' | 'last' | 'none') => {
    const first = enabled[0]?.value ?? null
    const last = enabled[enabled.length - 1]?.value ?? null
    const chosenVisible = enabled.find((o) => chosen.includes(o.value))?.value ?? null
    setActive(
      highlight === 'first' ? first : highlight === 'last' ? last : highlight === 'chosen' ? (multiple ? null : chosenVisible) : null,
    )
    setOpen(true)
  }

  // Close and stop typing. Single goes back to showing the chosen option.
  const close = () => {
    setOpen(false)
    setActive(null)
    setQuery(null)
  }

  // Leaving the field: as close(), except that a Single text box you emptied clears the choice
  const leave = () => {
    if (!multiple && query === '' && chosen.length) onChosenChange([])
    close()
  }

  const pick = (option: ComboboxOption) => {
    if (option.disabled) return
    if (multiple) {
      const isChosen = chosen.includes(option.value)
      onChosenChange(isChosen ? chosen.filter((v) => v !== option.value) : [...chosen, option.value])
      setActive(option.value)
      // The list stays open and what's typed stays, so you can tick several matches
    } else {
      onChosenChange([option.value])
      close()
    }
  }

  const clear = () => {
    onChosenChange([])
    setQuery(null)
    inputRef.current?.focus()
  }

  const move = (step: 1 | -1) => {
    if (enabled.length === 0) return
    const index = enabled.findIndex((o) => o.value === active)
    if (index === -1) {
      setActive((step === 1 ? enabled[0] : enabled[enabled.length - 1]).value)
      return
    }
    const next = Math.min(Math.max(index + step, 0), enabled.length - 1)
    setActive(enabled[next].value)
  }

  /* ---- Keyboard, in the text box ---- */
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (!open) openList(event.altKey ? 'none' : multiple ? 'first' : chosen.length ? 'chosen' : 'first')
        else if (!event.altKey) move(1)
        break
      case 'ArrowUp':
        event.preventDefault()
        if (open && event.altKey) close()
        else if (!open) openList(multiple ? 'last' : chosen.length ? 'chosen' : 'last')
        else move(-1)
        break
      case 'Enter':
        // Picks the highlighted option. (With the list closed, Enter still submits a form.)
        if (open && active != null) {
          event.preventDefault()
          const option = visible.find((o) => o.value === active)
          if (option) pick(option)
        } else if (open) {
          event.preventDefault()
        }
        break
      case 'Escape':
        // First Escape closes the list; a second one clears what's typed
        if (open || query != null) {
          event.preventDefault()
          close()
        }
        break
      case 'Tab':
        leave()
        break
    }
  }

  // Leaving the field (focus goes somewhere outside it, and outside the list)
  const onBlur = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null
    if (next && rootRef.current?.contains(next)) return
    setFocused(false)
    leave()
  }

  // Clicking the field puts the caret in the text box and opens or closes the list.
  // A click in the text box itself only opens it, so you can place the caret while it's open.
  const onFieldPointerDown = (event: PointerEvent) => {
    if (disabled || event.button !== 0) return
    const target = event.target as HTMLElement
    if (target.closest('button')) return
    if (target !== inputRef.current) event.preventDefault()
    inputRef.current?.focus()
    if (target === inputRef.current) {
      if (!open) openList('chosen')
    } else if (open) close()
    else openList('chosen')
  }

  /* ---- Display ---- */
  const message = error || supportingText
  const messageTone = disabled ? 'disabled' : error ? 'error' : 'neutral'
  const count = chosen.length
  const showChip = multiple && count > 0
  const showClear = !multiple && count > 0 && !disabled
  const inputValue = query ?? (multiple ? '' : chosenLabel)
  const placeholderText = placeholder ?? (multiple ? 'Find options...' : 'Find an option...')

  // Group the matching options. A new group starts wherever the group name changes.
  const sections: { group?: string; options: ComboboxOption[] }[] = []
  for (const option of visible) {
    const last = sections[sections.length - 1]
    if (last && last.group === option.group) last.options.push(option)
    else sections.push({ group: option.group, options: [option] })
  }

  const classNames = [
    field.textInput,
    field[variant],
    field[size],
    select.select,
    select[variant],
    multi[size],
    styles.combobox,
    showChip && styles.hasChip,
    error && field.error,
    error && select.error,
    disabled && field.disabled,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div ref={rootRef} className={classNames} onFocus={() => setFocused(true)} onBlur={onBlur}>
      {label ? (
        <label id={labelId} htmlFor={inputId} className={[field.label, select.label].join(' ')}>
          {label}
        </label>
      ) : (
        <span id={labelId} hidden>
          {ariaLabel}
        </span>
      )}

      <Popover.Root open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
        <Popover.Anchor asChild>
          <div ref={setField} className={[field.field, styles.field].join(' ')} onPointerDown={onFieldPointerDown}>
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              role="combobox"
              autoComplete="off"
              spellCheck={false}
              disabled={disabled}
              value={inputValue}
              placeholder={showChip ? undefined : placeholderText}
              aria-labelledby={labelId}
              aria-expanded={open}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={open && active != null ? optionId(active) : undefined}
              aria-invalid={error ? true : undefined}
              aria-describedby={[message ? messageId : null, showChip ? `${inputId}-count` : null].filter(Boolean).join(' ') || undefined}
              className={[field.input, styles.input].join(' ')}
              onChange={(event) => {
                const text = event.target.value
                setQuery(text)
                // Highlight the first match as you type
                const first = (text ? options.filter((o) => filter(o, text)) : options).find((o) => !o.disabled)
                setActive(text ? (first?.value ?? null) : null)
                setOpen(true)
              }}
              onKeyDown={onKeyDown}
            />

            {/* Multi: the chip. It comes after the text box in Tab order but sits before it on screen,
                so tabbing into the field lands on the text box first. While you're in the field it
                shortens to just the number, to leave room for typing (as in Figma). */}
            {showChip && (
              <span
                className={styles.chip}
                // Keep focus in the text box while the × is pressed, so the chip doesn't change size mid-click
                onPointerDown={(event) => event.preventDefault()}
              >
                <span id={`${inputId}-count`} hidden>
                  {formatCount(count)} chosen
                </span>
                <Chip
                  size="medium"
                  shape="inherit"
                  className={disabled ? styles.chipDisabled : undefined}
                  onDismiss={disabled ? undefined : clear}
                  dismissLabel={clearLabel}
                >
                  {focused ? String(count) : formatCount(count)}
                </Chip>
              </span>
            )}

            <span className={styles.trailing}>
              {error && <AlertCircleFilled className={select.alertIcon} />}
              {showClear ? (
                <button
                  type="button"
                  className={styles.clear}
                  aria-label={clearLabel}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={clear}
                >
                  <span className={styles.clearMark} aria-hidden="true">
                    <X />
                  </span>
                </button>
              ) : (
                <span className={[select.chevron, styles.chevron, open && styles.open].filter(Boolean).join(' ')} aria-hidden="true">
                  <ChevronDown />
                </span>
              )}
            </span>
          </div>
        </Popover.Anchor>

        <Popover.Portal>
          <Popover.Content
            side="bottom"
            align="start"
            collisionPadding={8}
            // The list itself is the listbox inside; this is just its floating panel
            role="presentation"
            tabIndex={undefined}
            // Focus stays in the text box: the list is only highlighted, never focused
            onOpenAutoFocus={(event) => event.preventDefault()}
            onCloseAutoFocus={(event) => event.preventDefault()}
            // Clicks on the field itself are handled above, not treated as "outside"
            onInteractOutside={(event) => {
              if (fieldRef.current?.contains(event.target as Node)) event.preventDefault()
            }}
            // Clicking in the list (options, scrollbar) mustn't take focus from the text box
            onPointerDown={(event) => event.preventDefault()}
            data-surface={modes.surface}
            data-roundness={modes.roundness}
            data-input={input}
            className={[list.panel, list[itemSize[size]], styles.content, styles[variant]].join(' ')}
          >
            <div
              id={listId}
              role="listbox"
              aria-labelledby={labelId}
              aria-multiselectable={multiple || undefined}
              className={styles.listbox}
            >
              {sections.map((section, sectionIndex) => (
                <Section key={`${section.group ?? ''}-${sectionIndex}`} section={section} index={sectionIndex} groupId={`${inputId}-group-${sectionIndex}`}>
                  {section.options.map((option) => {
                    const isChosen = chosen.includes(option.value)
                    return (
                      <div
                        key={option.value}
                        id={optionId(option.value)}
                        role="option"
                        aria-selected={isChosen}
                        aria-disabled={option.disabled || undefined}
                        data-disabled={option.disabled ? '' : undefined}
                        data-highlighted={active === option.value ? '' : undefined}
                        data-state={isChosen ? 'checked' : 'unchecked'}
                        className={[list.item, multi.item, styles.option].join(' ')}
                        onPointerMove={() => !option.disabled && active !== option.value && setActive(option.value)}
                        onClick={() => pick(option)}
                      >
                        {multiple && (
                          <span className={multi.checkbox} aria-hidden="true">
                            <span className={multi.box}>
                              <Check />
                            </span>
                          </span>
                        )}
                        <span className={list.itemText}>
                          <span>{option.label}</span>
                          {option.description && <span className={list.description}>{option.description}</span>}
                        </span>
                        {!multiple && isChosen && (
                          <span className={[list.icon, list.check].join(' ')} aria-hidden="true">
                            <Check />
                          </span>
                        )}
                      </div>
                    )
                  })}
                </Section>
              ))}
            </div>
            {visible.length === 0 && (
              <div role="status" className={[list.item, styles.empty].join(' ')}>
                {emptyText}
              </div>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      {/* Sends the choice(s) with a form */}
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

// A group of options: a divider before every group but the first, and its Group Label if it has a name
function Section({
  section,
  index,
  groupId,
  children,
}: {
  section: { group?: string }
  index: number
  groupId: string
  children: ReactNode
}) {
  // The divider is only drawn: a listbox may only hold options and groups
  const divider = index > 0 && <div aria-hidden="true" className={list.divider} />
  if (!section.group)
    return (
      <>
        {divider}
        {children}
      </>
    )
  return (
    <>
      {divider}
      <div role="group" aria-labelledby={groupId}>
        <div id={groupId} role="presentation" className={list.groupLabel}>
          {section.group}
        </div>
        {children}
      </div>
    </>
  )
}
