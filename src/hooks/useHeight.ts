import { useCallback, useState } from 'react'

/** Altura de un elemento, al día aunque cambie. Devuelve la función que va en su `ref`. */
export function useHeight() {
  const [height, setHeight] = useState(0)
  const ref = useCallback((el: HTMLElement | null) => {
    if (!el) return
    setHeight(el.offsetHeight)
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, height] as const
}
