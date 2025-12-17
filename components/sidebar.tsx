"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn, ADMIN_NAME } from "@/lib/utils"
import {
  Home,
  Users,
  CreditCard,
  Wallet,
  TrendingUp,
  UserCog,
  LayoutDashboard,
  FileText,
  Building2,
} from "lucide-react"

const navigation = [
  { name: "Home", href: "/", icon: Home },
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Members", href: "/members", icon: Users },
  { name: "Transactions", href: "/transactions", icon: CreditCard },
  { name: "Savings", href: "/savings", icon: Wallet },
  { name: "Loans", href: "/loans", icon: TrendingUp },
  { name: "Shares", href: "/shares", icon: Building2 },
  { name: "Staff", href: "/staff", icon: UserCog },
  { name: "Daily Report", href: "/reports", icon: FileText },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="flex h-screen w-64 flex-col bg-sidebar border-r border-sidebar-border">
      <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-6">
        <Building2 className="h-8 w-8 text-sidebar-primary" />
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-sidebar-foreground">Apex Financial</span>
          <span className="text-xs text-sidebar-foreground/70">Cooperative CU</span>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>
      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-accent-foreground">
            <span className="text-sm font-semibold">{ADMIN_NAME.split(" ").map((n) => n.charAt(0)).join("")}</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-sidebar-foreground">{ADMIN_NAME}</p>
            <p className="text-xs text-sidebar-foreground/70">Administrator</p>
          </div>
        </div>
      </div>
    </div>
  )
}
