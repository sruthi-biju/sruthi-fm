import { useEffect, useRef } from 'react'

/** setInterval that only runs while `active` is true and cleans up on unmount. */
export function useInterval(fn: () => void, ms: number, active: boolean) {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => ref.current(), ms)
    return () => window.clearInterval(id)
  }, [ms, active])
}
