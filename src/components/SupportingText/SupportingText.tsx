import type { HTMLAttributes, ReactNode } from 'react'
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

// The filled alert icon from the WIII Figma file (icon/alert-circle-filled).
// Lucide has no filled icons, so this one is drawn here. The "!" is cut out
// of the circle, so a single fill color is all it needs.
function AlertCircleFilled() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 22.5C17.799 22.5 22.5 17.799 22.5 12C22.5 6.20101 17.799 1.5 12 1.5C6.20101 1.5 1.5 6.20101 1.5 12C1.5 17.799 6.20101 22.5 12 22.5ZM11.25 7.95007V11.9506C11.2503 12.3646 11.5859 12.7006 12 12.7006C12.4141 12.7006 12.7497 12.3646 12.75 11.9506V7.95007C12.75 7.53586 12.4142 7.20007 12 7.20007C11.5858 7.20007 11.25 7.53586 11.25 7.95007ZM12.7603 15.9496C12.76 15.5357 12.4242 15.1997 12.0103 15.1996H12C11.5859 15.1996 11.2503 15.5356 11.25 15.9496C11.25 16.3638 11.5858 16.6996 12 16.6996H12.0103C12.4244 16.6994 12.7603 16.3637 12.7603 15.9496Z"
      />
    </svg>
  )
}
