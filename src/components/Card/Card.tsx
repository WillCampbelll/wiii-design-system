import type {
    AnchorHTMLAttributes,
    ButtonHTMLAttributes,
    HTMLAttributes,
    MouseEventHandler,
    ReactNode,
  } from 'react'
  import styles from './Card.module.css'
  
  export type CardVariant = 'outlined' | 'filled'
  
  type BaseProps = {
    /** Visual style. Matches the Style property in Figma. */
    variant?: CardVariant
    /** The card's content. Like the Content slot in Figma: the card adds no padding, the content brings its own. */
    children: ReactNode
  }
  
  // A plain card: no href, no onClick
  type StaticCardProps = BaseProps &
    HTMLAttributes<HTMLDivElement> & {
      href?: never
      onClick?: never
    }
  
  // A tile that goes somewhere: give it an href, and it becomes a link
  type LinkTileProps = BaseProps &
    AnchorHTMLAttributes<HTMLAnchorElement> & {
      href: string
    }
  
  // A tile that does something: give it an onClick, and it becomes a button
  type ButtonTileProps = BaseProps &
    ButtonHTMLAttributes<HTMLButtonElement> & {
      href?: never
      onClick: MouseEventHandler<HTMLButtonElement>
    }
  
  export type CardProps = StaticCardProps | LinkTileProps | ButtonTileProps
  
  export function Card({ variant = 'outlined', className, ...rest }: CardProps) {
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