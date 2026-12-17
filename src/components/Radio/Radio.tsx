import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { SupportingText } from '../SupportingText/SupportingText'
import styles from './Radio.module.css'

// Everything a normal radio <input> accepts (name, value, checked, onChange, disabled…),
// except type, which is always "radio"
type BaseProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  /** Error message shown underneath. Matches State=Error in Figma. */
  error?: ReactNode
}

// A radio with a visible label…
type LabeledProps = BaseProps & {
  /** The text next to the circle. Matches Label Text in Figma. */
  label: ReactNode
}

// …or without one (Show Label off in Figma), which then needs an aria-label for screen readers
// (or an aria-labelledby that points at text elsewhere, as selectable Card tiles do)
type UnlabeledProps = BaseProps & { label?: never } & (
    | { 'aria-label': string }
    | { 'aria-labelledby': string }
  )

export type RadioProps = LabeledProps | UnlabeledProps

export function Radio({ label, error, className, ...rest }: RadioProps) {
  const errorId = useId()

  const classNames = [styles.radio, error && styles.error, rest.disabled && styles.disabled, className]
    .filter(Boolean)
    .join(' ')

  const describedBy = [rest['aria-describedby'], error ? errorId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className={classNames}>
      <label className={styles.row}>
        <span className={styles.control}>
          <input
            {...rest}
            type="radio"
            className={styles.input}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
          />
          <span className={styles.circle} aria-hidden="true">
            <span className={styles.dot} />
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
