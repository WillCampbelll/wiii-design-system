import type { HTMLAttributes } from 'react'
import styles from './Surface.module.css'

export type SurfaceLevel = 'primary' | 'secondary' | 'tertiary'

// The HTML elements a Surface can render as. Pick the one that describes the area
// (a <section> of a page, the <main> content, an <aside> panel…); it looks the same either way.
type SurfaceElement = 'div' | 'section' | 'main' | 'aside' | 'header' | 'footer' | 'article' | 'nav'

export type SurfaceProps = HTMLAttributes<HTMLElement> & {
  /** Which background to paint: Background/Default/Primary, Secondary or Tertiary. */
  level?: SurfaceLevel
  /** The HTML element to render. Defaults to a `<div>`. */
  as?: SurfaceElement
}

// An area with a background color. It also sets the matching Surface mode
// (On Primary Bg, On Secondary Bg, On Tertiary Bg), so every component inside
// picks the right colors for that background, like setting a frame's fill and
// mode together in Figma. Surfaces can be nested; the closest one wins.
export function Surface({ level = 'primary', as: Tag = 'div', className, ...rest }: SurfaceProps) {
  const classNames = [styles.surface, styles[level], className].filter(Boolean).join(' ')

  return <Tag {...rest} data-surface={`on-${level}-bg`} className={classNames} />
}
