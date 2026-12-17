import { useCallback, useEffect, useRef, useState } from 'react'

// Shared by every component that opens an Option List (Menu, Select, and later Combobox)

export type LocalModes = { surface?: string; roundness?: string }

// The list is drawn at the end of the page (a "portal"), so it can float above everything.
// That takes it out of any <Surface> or data-roundness area the trigger sits in, so this
// copies the nearest Surface and Roundness modes from around the trigger onto the list.
// That way the list's Surface/Default matches the background it opened over.
// Call read() when the list opens; give registerTrigger to the trigger as its ref.
export function useLocalModes() {
  const triggerRef = useRef<HTMLElement | null>(null)
  const [modes, setModes] = useState<LocalModes>({})
  const read = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    setModes({
      surface: trigger.closest('[data-surface]')?.getAttribute('data-surface') ?? undefined,
      roundness: trigger.closest('[data-roundness]')?.getAttribute('data-roundness') ?? undefined,
    })
  }, [])
  const registerTrigger = useCallback((element: HTMLElement | null) => {
    triggerRef.current = element
  }, [])
  return { modes, read, registerTrigger }
}

export type InputType = 'keyboard' | 'pointer'

// Radix moves focus to whichever item the mouse is over, so the browser can't tell
// keyboard focus from mouse hover on its own. This keeps track of the last input used,
// so the items can show Figma's Focus look (keyboard) or Hover look (mouse).
// Put the result on the list as data-input.
export function useInputType(): InputType {
  const [input, setInput] = useState<InputType>('pointer')
  useEffect(() => {
    const keyboard = () => setInput('keyboard')
    const pointer = () => setInput('pointer')
    window.addEventListener('keydown', keyboard, true)
    window.addEventListener('pointerdown', pointer, true)
    window.addEventListener('pointermove', pointer, true)
    return () => {
      window.removeEventListener('keydown', keyboard, true)
      window.removeEventListener('pointerdown', pointer, true)
      window.removeEventListener('pointermove', pointer, true)
    }
  }, [])
  return input
}
