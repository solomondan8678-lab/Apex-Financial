"use client"

import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Notifications } from "./notifications"
import { useSearch } from "@/hooks/search-context"

function SearchInput() {
  const { query, setQuery } = useSearch()
  return (
    <Input
      type="search"
      placeholder="Search members, transactions..."
      className="pl-10"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
    />
  )
}

interface HeaderProps {
  title: string
  subtitle?: string
}

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="flex h-16 items-center justify-between px-8">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
          <div className="flex items-center gap-4">
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <SearchInput />
          </div>
          <div className="flex items-center gap-2">
            <Notifications />
          </div>
        </div>
      </div>
    </header>
  )
}
