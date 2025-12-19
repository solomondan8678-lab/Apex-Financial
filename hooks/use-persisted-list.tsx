"use client"

import { useEffect, useCallback, useState } from "react"

export default function usePersistedList<T>(key: string, fallback: T[] = [], updateEventName = "") {
  const [list, setList] = useState<T[]>(fallback)

  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem(key)
        setList(raw ? (JSON.parse(raw) as T[]) : fallback)
      } catch {
        setList(fallback)
      }
    }

    load()

    const handler = () => load()
    window.addEventListener("storage", handler)
    if (updateEventName) window.addEventListener(updateEventName, handler as EventListener)
    return () => {
      window.removeEventListener("storage", handler)
      if (updateEventName) window.removeEventListener(updateEventName, handler as EventListener)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, updateEventName])

  const save = useCallback(
    (next: T[]) => {
      try {
        localStorage.setItem(key, JSON.stringify(next))
        if (updateEventName) window.dispatchEvent(new Event(updateEventName))
      } catch {
        // ignore
      }
    },
    [key, updateEventName],
  )

  return { list, setList, save }
}
