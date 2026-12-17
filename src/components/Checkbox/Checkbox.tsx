import { useEffect, useId, useRef } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { Check, Minus } from 'lucide-react'
import { SupportingText } from '../SupportingText/SupportingText'
import styles from './Checkbox.module.css'

// Everything a normal checkbox <input> accepts (checked, onChange, name, disabled…),
// except type, which is always "checkbox"
type BaseProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  /** Shows the "partly checked" minus, e.g. for a "select all" box. Matches Checked=Indeterminate in Figma. */
  indeterminate?: boolean
  /** Error message shown underneath. Matches State=Error in Figma. */
  error?: ReactNode
}

// A checkbox with a visible label…
type LabeledProps = BaseProps & {
  /** The text next to the box. Matches Checkbox Label Text in Figma. */
  label: ReactNode
}

// …or without one (Show Label off in Figma), which then needs an aria-label for screen readers
// (or an aria-labelledby that points at text elsewhere, as selectable Card tiles do)
type UnlabeledProps = BaseProps & { label?: never } & (
    | { 'aria-label': string }
    | { 'aria-labelledby': string }
  )

export type CheckboxProps = LabeledProps | UnlabeledProps

export function Checkbox({ label, indeterminate = false, error, className, ...rest }: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const errorId = useId()

  // "Indeterminate" isn't an HTML attribute, so it can only be set from JavaScript
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate])

  const classNames = [
    styles.checkbox,
    error && styles.error,
    rest.disabled && styles.disabled,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const describedBy = [rest['aria-describedby'], error ? errorId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className={classNames}>
      <label className={styles.row}>
        <span className={styles.control}>
          <input
            {...rest}
            ref={inputRef}
            type="checkbox"
            className={styles.input}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
          />
          <span className={styles.box} aria-hidden="true">
            <Check className={styles.check} />
            <Minus className={styles.minus} />
          </span>
        </span>
        {label && <span className={styles.label}>{label}</span>}
      </label>
      {error && (
        <SupportingText id={errorId} tone="error">
          {error}
        </SupportingText>
      )}
    </div>
  )
}
