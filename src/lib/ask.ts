import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

/** Remembers which control opened Mini Sruthi so Close can return focus to it. */
export const askOpener: { el: HTMLElement | null } = { el: null }

export function useOpenAsk() {
  const [, setParams] = useSearchParams()
  return useCallback(
    (e?: React.SyntheticEvent<HTMLElement>) => {
      askOpener.el = e?.currentTarget ?? (document.activeElement as HTMLElement | null)
      setParams(
        (p) => {
          const n = new URLSearchParams(p)
          n.set('ask', '1')
          return n
        },
        { replace: true, preventScrollReset: true },
      )
    },
    [setParams],
  )
}
