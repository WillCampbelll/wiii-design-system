import { useId } from 'react'
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  MouseEventHandler,
  ReactNode,
} from 'react'
import { Checkbox } from '../Checkbox/Checkbox'
import { Radio } from '../Radio/Radio'
import styles from './Card.module.css'

export type CardVariant = 'outlined' | 'filled'

type BaseProps = {
  /** Visual style. Matches the Style property in Figma. */
  variant?: CardVariant
  /** The card's content. Like the Content slot in Figma: the card adds no padding, the content brings its own. */
  children: ReactNode
}

// A plain card: no href, no onClick, no select
type StaticCardProps = BaseProps &
  HTMLAttributes<HTMLDivElement> & {
    href?: never
    onClick?: never
    select?: never
  }

// A tile that goes somewhere: give it an href, and it becomes a link
type LinkTileProps = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string
    select?: never
  }

// A tile that does something: give it an onClick, and it becomes a button
type ButtonTileProps = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never
    onClick: MouseEventHandler<HTMLButtonElement>
    select?: never
  }

// A tile that gets picked: give it select, and it gets a checkbox or radio in its top-right corner.
// Everything else (checked, onChange, name, value, disabled…) goes to that checkbox or radio,
// except className and style, which go to the card.
type SelectTileProps = BaseProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> & {
    /** "checkbox" to pick several tiles, "radio" to pick one from tiles that share a name. */
    select: 'checkbox' | 'radio'
    href?: never
  }

export type CardProps = StaticCardProps | LinkTileProps | ButtonTileProps | SelectTileProps

export function Card(props: CardProps) {
  if (props.select !== undefined) return <SelectTile {...props} />

  const { variant = 'outlined', className, ...rest } = props

  // A card with an href or an onClick is a Tile: it gets hover and focus styles
  const isTile = rest.href !== undefined || rest.onClick !== undefined

  const classNames = [styles.card, styles[variant], isTile && styles.tile, className]
    .filter(Boolean)
    .join(' ')

  if (rest.href !== undefined) {
    return <a {...rest} className={classNames} />
  }

  if (rest.onClick !== undefined) {
    return <button type="button" {...rest} className={classNames} />
  }

  return <div {...rest} className={classNames} />
}

function SelectTile({ select, variant = 'outlined', className, style, children, ...inputProps }: SelectTileProps) {
  const contentId = useId()

  const classNames = [styles.card, styles[variant], styles.tile, styles.selectable, className]
    .filter(Boolean)
    .join(' ')

  // The checkbox or radio has no visible label of its own, so screen readers name it from
  // the card's content, unless you pass aria-label or aria-labelledby (e.g. just the title's id).
  const labelledBy =
    inputProps['aria-label'] === undefined ? (inputProps['aria-labelledby'] ?? contentId) : undefined

  const Control = select === 'checkbox' ? Checkbox : Radio

  return (
    <div className={classNames} style={style}>
      <div id={contentId} className={styles.selectContent}>
        {children}
      </div>
      <span className={styles.selectMark}>
        <Control {...inputProps} aria-label={inputProps['aria-label'] as string} aria-labelledby={labelledBy} />
      </span>
    </div>
  )
}
