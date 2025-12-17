"use client"

import { useState } from "react"
import { Bell, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

const MOCK_NOTIFICATIONS = [
  { id: "N-1", title: "New member registered", time: "2 hours ago" },
  { id: "N-2", title: "Loan payment processed", time: "5 hours ago" },
  { id: "N-3", title: "Share purchase completed", time: "1 day ago" },
]

export function Notifications() {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <Button variant="ghost" size="icon" onClick={() => setOpen((s) => !s)}>
        <Bell className="h-5 w-5" />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />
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
              {MOCK_NOTIFICATIONS.map((n) => (
                <div key={n.id} className="flex items-center justify-between text-sm">
                  <div>{n.title}</div>
                  <div className="text-muted-foreground text-xs">{n.time}</div>
                </div>
              ))}
              {MOCK_NOTIFICATIONS.length === 0 && <div className="text-sm text-muted-foreground">No notifications</div>}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
