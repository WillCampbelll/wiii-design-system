import type { ButtonHTMLAttributes, ReactNode } from 'react'
import styles from './Button.module.css'

// The 8 styles from Figma, written in code-friendly form
export type ButtonVariant =
  | 'primary'
  | 'outline'
  | 'ghost'
  | 'neutral'
  | 'neutral-ghost'
  | 'danger-primary'
  | 'danger-outline'
  | 'danger-ghost'

export type ButtonSize = 'large' | 'medium' | 'small'

// Everything a normal HTML <button> accepts (onClick, disabled, type…), plus our own props
type BaseProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  /** Visual style. Matches the Style property in Figma. */
  variant?: ButtonVariant
  /** Height and padding. Matches the Size property in Figma. */
  size?: ButtonSize
  /** Icon before the label, e.g. `<Plus />` from lucide-react */
  iconLeft?: ReactNode
  /** Icon after the label */
  iconRight?: ReactNode
}

// A button with a label…
type TextButtonProps = BaseProps & {
  children: ReactNode
}

// …or an icon-only button, which must have an aria-label so screen readers can announce it
type IconOnlyButtonProps = BaseProps & {
  children?: never
  'aria-label': string
}

export type ButtonProps = TextButtonProps | IconOnlyButtonProps

export function Button({
  variant = 'primary',
  size = 'large',
  iconLeft,
  iconRight,
  children,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  const isIconOnly = !children

  const classNames = [
    styles.button,
    styles[variant],
    styles[size],
    isIconOnly && styles.iconOnly,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button type={type} className={classNames} {...rest}>
      {iconLeft && <span className={styles.icon} aria-hidden="true">{iconLeft}</span>}
      {children}
      {iconRight && <span className={styles.icon} aria-hidden="true">{iconRight}</span>}
    </button>
  )
}