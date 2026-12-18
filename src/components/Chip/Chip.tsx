import type { HTMLAttributes, ReactNode } from 'react'
import { X } from 'lucide-react'
import styles from './Chip.module.css'

export type ChipVariant = 'filled' | 'tint' | 'outline'
export type ChipSize = 'large' | 'medium' | 'small'
export type ChipColor =
  | 'neutral'
  | 'brand'
  | 'success'
  | 'warning'
  | 'danger'
  | 'orange'
  | 'lime'
  | 'sky'
  | 'purple'
  | 'pink'

export type ChipProps = Omit<HTMLAttributes<HTMLSpanElement>, 'color'> & {
  /** The chip's text. Matches Chip Text in Figma. */
  children: ReactNode
  /** Visual style. Matches the Style property in Figma. */
  variant?: ChipVariant
  /** Height: large 24px, medium 20px, small 16px. Matches Height in Figma. */
  size?: ChipSize
  /** Color. Matches the Chip Colors mode in Figma. */
  color?: ChipColor
  /** Typeface. Matches the Chip Text mode in Figma. */
  font?: 'sans' | 'mono'
  /** Corner shape. Matches the Shape mode set on the chip in Figma.
   *  'inherit' follows the Shape mode around the chip instead (used inside Multi-Select's field). */
  shape?: 'square' | 'round' | 'circular' | 'inherit'
  /** Icon before the text, e.g. `<Tag />` from lucide-react */
  icon?: ReactNode
  /** Shows the dismiss (X) button, and runs when it's clicked */
  onDismiss?: () => void
  /** What screen readers announce for the X. Defaults to "Remove" plus the chip's text. */
  dismissLabel?: string
}

export function Chip({
  children,
  variant = 'filled',
  size = 'large',
  color = 'neutral',
  font = 'sans',
  shape = 'circular',
  icon,
  onDismiss,
  dismissLabel,
  className,
  ...rest
}: ChipProps) {
  const classNames = [
    styles.chip,
    styles[variant],
    styles[size],
    onDismiss && styles.dismissible,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const label = dismissLabel ?? (typeof children === 'string' ? `Remove ${children}` : 'Remove')

  return (
    <span
      {...rest}
      className={classNames}
      data-chip-color={color}
      data-chip-text={font}
      data-shape={shape === 'inherit' ? undefined : shape}
    >
      <span className={styles.content}>
        {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
        {children}
      </span>
      {onDismiss && (
        <button type="button" className={styles.dismiss} onClick={onDismiss} aria-label={label}>
          <span className={styles.dismissMark}>
            <X aria-hidden="true" />
          </span>
        </button>
      )}
    </span>
  )
}