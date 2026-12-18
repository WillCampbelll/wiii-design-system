import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import * as RadixAlert from '@radix-ui/react-alert-dialog'
import * as RadixDialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { Button } from '../Button/Button'
import styles from './Dialog.module.css'

// A window on top of the page, over a dimmed overlay (Background/Default/Overlay).
// Two components, matching Type in Figma:
//   <Dialog>       Type = Standard: title, ×, content, buttons.
//                  Closes on Escape, a click outside, or the ×.
//   <AlertDialog>  Type = Alert: for confirming something risky, like "Delete project?".
//                  No ×, doesn't close on a click outside, and focus starts on Cancel.
// Radix handles the behavior: focus moves into the dialog and stays there, the page
// behind can't be scrolled or clicked, Escape closes it, focus returns to whatever
// opened it, and screen readers hear it as a dialog with its title and description.

export type DialogSize = 'small' | 'medium' | 'large'

type SharedProps = {
  /** Matches Title in Figma. Screen readers announce it when the dialog opens. */
  title: ReactNode
  /** Text under the title. Matches Description in Figma. */
  description?: ReactNode
  /** Width: Small 400px, Medium 560px, Large 720px (never wider than the screen). Matches Size in Figma. */
  size?: DialogSize
  /** What opens the dialog, e.g. `<Button>Rename</Button>`. Leave it out to open the dialog with open/onOpenChange instead. */
  trigger?: ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

/* ----------------------------------------------------------------
   Dialog (Type = Standard)
---------------------------------------------------------------- */
export type DialogProps = SharedProps & {
  /** Anything below the description, like form fields. Matches the Content slot in Figma. */
  children?: ReactNode
  /** The buttons at the bottom, on the right. Wrap Cancel in `<DialogClose>` so it closes the dialog.
   *  Leave it out for no footer (Show Footer = No in Figma). */
  footer?: ReactNode
  /** What screen readers announce for the ×. */
  closeLabel?: string
}

export function Dialog({
  title,
  description,
  size = 'medium',
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  children,
  footer,
  closeLabel = 'Close',
  className,
}: DialogProps) {
  return (
    <RadixDialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
      <RadixDialog.Portal>
        <RadixDialog.Overlay className={styles.overlay} />
        <RadixDialog.Content
          className={[styles.dialog, styles[size], className].filter(Boolean).join(' ')}
          // The panel is Background/Default/Primary, so things inside it that use
          // Surface colors (like a Filled Text Input) should act as if on the Primary background
          data-surface="on-primary-bg"
          // Without a description, tell Radix there's nothing to describe the dialog
          {...(description ? {} : { 'aria-describedby': undefined })}
        >
          <div className={[styles.header, styles.withClose].join(' ')}>
            <RadixDialog.Title className={styles.title}>{title}</RadixDialog.Title>
            <RadixDialog.Close asChild>
              <Button variant="neutral-ghost" size="small" iconLeft={<X />} aria-label={closeLabel} />
            </RadixDialog.Close>
          </div>
          <div className={styles.body}>
            {description && <RadixDialog.Description className={styles.description}>{description}</RadixDialog.Description>}
            {children}
          </div>
          {footer && <div className={styles.footer}>{footer}</div>}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}

/** Closes the dialog when its child is clicked, e.g. `<DialogClose asChild><Button>Cancel</Button></DialogClose>` */
export function DialogClose(props: ComponentPropsWithoutRef<typeof RadixDialog.Close>) {
  return <RadixDialog.Close {...props} />
}

/* ----------------------------------------------------------------
   AlertDialog (Type = Alert)
---------------------------------------------------------------- */
export type AlertDialogProps = SharedProps & {
  /** The main button's text, e.g. "Delete". */
  actionLabel: ReactNode
  /** Runs when the main button is clicked. The dialog then closes. */
  onAction?: () => void
  /** Danger (red, as in Figma) for something that can't be undone; Primary otherwise. */
  actionVariant?: 'danger' | 'primary'
  /** The Cancel button's text. Cancel (and Escape) closes the dialog without doing anything. */
  cancelLabel?: ReactNode
  /** Optional extra content below the description. */
  children?: ReactNode
}

export function AlertDialog({
  title,
  description,
  size = 'small',
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  actionLabel,
  onAction,
  actionVariant = 'danger',
  cancelLabel = 'Cancel',
  children,
  className,
}: AlertDialogProps) {
  return (
    <RadixAlert.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <RadixAlert.Trigger asChild>{trigger}</RadixAlert.Trigger>}
      <RadixAlert.Portal>
        <RadixAlert.Overlay className={styles.overlay} />
        <RadixAlert.Content
          className={[styles.dialog, styles[size], className].filter(Boolean).join(' ')}
          data-surface="on-primary-bg"
          {...(description ? {} : { 'aria-describedby': undefined })}
        >
          <div className={styles.header}>
            <RadixAlert.Title className={styles.title}>{title}</RadixAlert.Title>
          </div>
          <div className={styles.body}>
            {description && <RadixAlert.Description className={styles.description}>{description}</RadixAlert.Description>}
            {children}
          </div>
          <div className={styles.footer}>
            {/* Radix puts focus on Cancel when the dialog opens, the safe choice */}
            <RadixAlert.Cancel asChild>
              <Button variant="outline" size="medium">
                {cancelLabel}
              </Button>
            </RadixAlert.Cancel>
            <RadixAlert.Action asChild>
              <Button variant={actionVariant === 'danger' ? 'danger-primary' : 'primary'} size="medium" onClick={onAction}>
                {actionLabel}
              </Button>
            </RadixAlert.Action>
          </div>
        </RadixAlert.Content>
      </RadixAlert.Portal>
    </RadixAlert.Root>
  )
}
