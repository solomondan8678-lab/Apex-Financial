"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { mockMembers, type Member } from "@/lib/mock-data"
import { formatDate } from "@/lib/utils"
import { useSearch } from "@/hooks/search-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, UserPlus, Eye } from "lucide-react"
import { AddMemberDialog } from "./add-member-dialog"

export function MembersTable() {
  const { query, setQuery } = useSearch()
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [members, setMembers] = useState<Member[]>(() => mockMembers)

  // persist members to localStorage so new members survive navigation/refresh
  useEffect(() => {
    try {
      const raw = localStorage.getItem("apex_members")
      if (raw) {
        const parsed = JSON.parse(raw) as Member[]
        setMembers(parsed)
      }
    } catch (e) {
      // ignore parse errors and keep defaults
    }
  }, [])

  useEffect(() => {
    const handler = () => {
      try {
        const raw = localStorage.getItem("apex_members")
        if (raw) {
          setMembers(JSON.parse(raw) as Member[])
        } else {
          setMembers(mockMembers)
        }
      } catch (e) {
        setMembers(mockMembers)
      }
    }

    window.addEventListener("apex_members_updated", handler)
    window.addEventListener("storage", handler)
    return () => {
      window.removeEventListener("apex_members_updated", handler)
      window.removeEventListener("storage", handler)
    }
  }, [])

  const q = (query || "").toLowerCase()

  const filteredMembers = members.filter((member) =>
    member.firstName.toLowerCase().includes(q) ||
    member.lastName.toLowerCase().includes(q) ||
    member.email.toLowerCase().includes(q) ||
    member.memberNumber.toLowerCase().includes(q),
  )

  const toggleStatus = (id: string) => {
    try {
      const raw = localStorage.getItem("apex_members")
      const existing = raw ? JSON.parse(raw) as Member[] : members
      const next = existing.map((m) => m.id === id ? { ...m, status: m.status === "active" ? "inactive" : "active" } : m)
      localStorage.setItem("apex_members", JSON.stringify(next))
      window.dispatchEvent(new CustomEvent("apex_members_updated"))
      window.dispatchEvent(new CustomEvent("apex_notification", { detail: { type: "member_status_changed", message: `Member status updated`, time: new Date().toISOString(), memberId: id } }))
    } catch (e) {
      // ignore
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Members</CardTitle>
              <CardDescription>A list of all registered credit union members</CardDescription>
            </div>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              Add Member
            </Button>
          </div>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by name, email, or member number..."
              className="pl-10"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Member #</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Phone</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Join Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member) => (
                  <tr key={member.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="px-4 py-4 text-sm font-medium text-foreground">{member.memberNumber}</td>
                    <td className="px-4 py-4 text-sm text-foreground">
                      {member.firstName} {member.lastName}
                    </td>
                      <td className="px-4 py-4 text-sm text-muted-foreground">{member.email}</td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">{member.phone}</td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {formatDate(member.joinDate)}
                    </td>
                    <td className="px-4 py-4">
                      <button onClick={() => toggleStatus(member.id)}>
                        <Badge variant={member.status === "active" ? "default" : "secondary"}>{member.status}</Badge>
                      </button>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Link href={`/members/${member.id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
  <AddMemberDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />
    </>
  )
}
