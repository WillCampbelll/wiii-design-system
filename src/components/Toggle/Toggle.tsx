import type { InputHTMLAttributes, ReactNode } from 'react'
import { Check, X } from 'lucide-react'
import styles from './Toggle.module.css'

export type ToggleVariant = 'filled' | 'outlined'
export type ToggleSize = 'default' | 'small'
export type ToggleLabelPosition = 'right' | 'left' | 'top'

// Everything a normal checkbox <input> accepts (checked, onChange, name, disabled…).
// "type" is always checkbox, and HTML's own "size" attribute is replaced by ours.
type BaseProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> & {
  /** Visual style. Matches the Style property in Figma. */
  variant?: ToggleVariant
  /** default: 42×24. small: 32×16. Matches Size in Figma. */
  size?: ToggleSize
  /** Uses the brand colors when on. Matches Branded in Figma. */
  branded?: boolean
  /** Where the label sits. Matches Label Position in Figma. */
  labelPosition?: ToggleLabelPosition
  /** Shows × and ✓ inside the thumb (default size only). Matches Thumb Icon in Figma. */
  thumbIcon?: boolean
}

// A toggle with a visible label…
type LabeledProps = BaseProps & {
  /** The text next to the toggle. Matches Label Text in Figma. */
  label: ReactNode
}

// …or without one (Show Label off in Figma), which then needs an aria-label for screen readers
type UnlabeledProps = BaseProps & {
  label?: never
  'aria-label': string
}

export type ToggleProps = LabeledProps | UnlabeledProps

export function Toggle({
  label,
  variant = 'filled',
  size = 'default',
  branded = false,
  labelPosition = 'right',
  thumbIcon = true,
  className,
  ...rest
}: ToggleProps) {
  const classNames = [
    styles.toggle,
    styles[variant],
    styles[size],
    styles[labelPosition],
    branded && styles.branded,
    rest.disabled && styles.disabled,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const showIcons = thumbIcon && size === 'default'

  return (
    <label className={classNames}>
      <span className={styles.control}>
        <input {...rest} type="checkbox" role="switch" className={styles.input} />
        <span className={styles.track} aria-hidden="true">
          <span className={styles.thumb}>
            {showIcons && <X className={styles.offIcon} />}
            {showIcons && <Check className={styles.onIcon} />}
          </span>
        </span>
      </span>
      {label && <span className={styles.label}>{label}</span>}
    </label>
  )
}
