import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { AlertCircleFilled } from '../icons/AlertCircleFilled'
import { SupportingText } from '../SupportingText/SupportingText'
import styles from './TextInput.module.css'

export type TextInputVariant = 'filled' | 'outlined'
export type TextInputSize = 'xlarge' | 'large' | 'medium' | 'small'

// Everything a normal <input> accepts (value, onChange, placeholder, type, disabled…),
// except the HTML "size" attribute, which we use for the Figma sizes instead
type BaseProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  /** Filled: underline only. Outlined: a box. Matches Style in Figma. */
  variant?: TextInputVariant
  /** XLarge puts the label inside the field; the others put it above. Matches Size in Figma. */
  size?: TextInputSize
  /** Helper text under the field. Matches Supporting Text in Figma. */
  supportingText?: ReactNode
  /** Error message under the field. Turns the field red and adds the alert icon. Matches State=Error in Figma. */
  error?: ReactNode
}

// A field with a visible label…
type LabeledProps = BaseProps & {
  /** Matches Label in Figma. */
  label: ReactNode
}

// …or without one, which then needs an aria-label for screen readers
type UnlabeledProps = BaseProps & {
  label?: never
  'aria-label': string
}

export type TextInputProps = LabeledProps | UnlabeledProps

export function TextInput({
  label,
  variant = 'filled',
  size = 'xlarge',
  supportingText,
  error,
  className,
  id,
  ...rest
}: TextInputProps) {
  // Connects the <label> to the <input> (so clicking the label focuses the field),
  // and the message underneath to the input (so screen readers read it out)
  const autoId = useId()
  const inputId = id ?? autoId
  const messageId = `${inputId}-message`

  // An error message replaces the helper text, like in Figma
  const message = error || supportingText
  const messageTone = rest.disabled ? 'disabled' : error ? 'error' : 'neutral'

  const classNames = [
    styles.textInput,
    styles[variant],
    styles[size],
    error && styles.error,
    rest.disabled && styles.disabled,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const describedBy = [rest['aria-describedby'], message ? messageId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className={classNames}>
      {/* The label comes first in the code; for XLarge the CSS places it inside the field */}
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}
      <div className={styles.field}>
        <input
          {...rest}
          id={inputId}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
        {error && <AlertCircleFilled className={styles.alertIcon} />}
      </div>
      {message && (
        // icon={false}: in a text field the alert icon sits inside the field, not by the message
        <SupportingText id={messageId} tone={messageTone} icon={false} className={styles.message}>
          {message}
        </SupportingText>
      )}
    </div>
  )
}
