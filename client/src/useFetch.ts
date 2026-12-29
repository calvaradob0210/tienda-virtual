import { useEffect, useState } from 'react'

type State<T> = { url: string; data?: T; error?: string }

export function useFetch<T>(url: string) {
  const [state, setState] = useState<State<T>>({ url })

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const res = await fetch(url, { signal: controller.signal })
        if (res.status === 404) {
          setState({ url, error: 'No encontramos este producto.' })
          return
        }
        if (!res.ok) throw new Error()
        const data = (await res.json()) as T
        setState({ url, data })
      } catch {
        if (!controller.signal.aborted) {
          setState({ url, error: 'No pudimos cargar la información. Inténtalo de nuevo.' })
        }
      }
    }

    load()
    return () => controller.abort()
  }, [url])

  return state.url === url ? state : { url }
}
