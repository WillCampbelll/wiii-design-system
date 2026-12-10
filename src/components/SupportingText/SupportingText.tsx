import type { HTMLAttributes, ReactNode } from 'react'
import { AlertCircleFilled } from '../icons/AlertCircleFilled'
import styles from './SupportingText.module.css'

export type SupportingTextTone = 'neutral' | 'error' | 'disabled'

export type SupportingTextProps = HTMLAttributes<HTMLParagraphElement> & {
  /** The message. Matches Supporting Text in Figma. */
  children: ReactNode
  /** neutral: helper text. error: red, with the alert icon. disabled: grayed out. */
  tone?: SupportingTextTone
  /** Icon before the text. Errors get the alert icon unless you pass a different one. */
  icon?: ReactNode
}

export function SupportingText({ children, tone = 'neutral', icon, className, ...rest }: SupportingTextProps) {
  const leadingIcon = icon ?? (tone === 'error' ? <AlertCircleFilled /> : null)

  const classNames = [styles.supportingText, styles[tone], className].filter(Boolean).join(' ')

  return (
    <p {...rest} className={classNames}>
      {leadingIcon && <span className={styles.icon} aria-hidden="true">{leadingIcon}</span>}
      <span>{children}</span>
    </p>
  )
}
