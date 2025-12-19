"use client"

import { useEffect, useState } from "react"
import { Bell, X } from "lucide-react"
import { Button } from "@/components/ui/button"

type Notif = { id: string; type: string; message: string; time: string; meta?: any }

function relativeTime(iso: string) {
  const delta = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (delta < 60) return `${delta}s ago`
  if (delta < 3600) return `${Math.floor(delta / 60)}m ago`
  if (delta < 86400) return `${Math.floor(delta / 3600)}h ago`
  return `${Math.floor(delta / 86400)}d ago`
}

export function Notifications() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Notif[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    // mark hydrated to avoid rendering client-only data during SSR/first paint
    setHydrated(true)

    const load = () => {
      try {
        const raw = localStorage.getItem("apex_notifications")
        setItems(raw ? JSON.parse(raw) : [])
      } catch {
        setItems([])
      }
    }

    const addHandler = (e: Event) => {
      const detail = (e as CustomEvent).detail
      if (!detail) return
      const n: Notif = { id: String(Date.now()) + Math.random(), type: detail.type, message: detail.message, time: detail.time || new Date().toISOString(), meta: detail }
      setItems((prev) => {
        const next = [n, ...prev].slice(0, 50)
        try { localStorage.setItem("apex_notifications", JSON.stringify(next)) } catch {}
        return next
      })
    }

    const onStorage = () => {
      try { const raw = localStorage.getItem("apex_notifications"); setItems(raw ? JSON.parse(raw) : []) } catch { setItems([]) }
    }

    load()
    window.addEventListener("apex_notification", addHandler as EventListener)
    window.addEventListener("storage", onStorage)
    return () => {
      window.removeEventListener("apex_notification", addHandler as EventListener)
      window.removeEventListener("storage", onStorage)
    }
  }, [])

  return (
    <div className="relative">
      <Button variant="ghost" size="icon" onClick={() => setOpen((s) => !s)}>
        <Bell className="h-5 w-5" />
        {items.length > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />}
      </Button>

      {open ? (
        <div className="absolute right-0 mt-2 w-80 rounded-lg border border-border bg-card shadow-lg z-50">
          <div className="p-3">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold">Notifications</h4>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-2">
              {items.length === 0 && <div className="text-sm text-muted-foreground">No notifications</div>}
              {items.map((n) => (
                <div key={n.id} className="flex items-center justify-between text-sm">
                  <div className="pr-2">
                    <div className="font-medium">{n.message}</div>
                    <div className="text-xs text-muted-foreground">{relativeTime(n.time)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
