"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { MemberProfile } from "@/components/member-profile"
import { mockMembers, type Member } from "@/lib/mock-data"

export default function MemberDetailPage(props: { params: any }) {
  // Route params can be a Promise in certain Next.js configurations.
  // Use React.use to unwrap if necessary, otherwise read directly.
  // Avoid destructuring `params` before unwrapping.
  const maybeParams = props.params
  const unwrappedParams = (typeof (maybeParams as any)?.then === "function" && (React as any).use)
    ? (React as any).use(maybeParams)
    : maybeParams

  const id = unwrappedParams?.id as string | undefined
  const router = useRouter()
  const [member, setMember] = useState<Member | null>(null)

  useEffect(() => {
    if (!id) {
      setMember(null)
      return
    }

    try {
      const raw = localStorage.getItem("apex_members")
      const stored: Member[] = raw ? JSON.parse(raw) : []
      // prefer stored members (created in-app) first, then fallback to mock data
      const combined = [...stored, ...mockMembers]
      const found = combined.find((m) => String(m.id) === String(id)) || null
      setMember(found)
    } catch (e) {
      const found = mockMembers.find((m) => String(m.id) === String(id)) || null
      setMember(found)
    }
  }, [id])

  if (!member) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 overflow-auto">
          <Header title="Member Not Found" subtitle="" />
          <main className="p-8">
            <div className="text-center text-muted-foreground">Member not found. It may not have been saved correctly.</div>
          </main>
        </div>
      </div>
    )
  }

  const handleUpdated = (m: Member) => setMember(m)
  const handleDeleted = (id: string) => router.push("/members")

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title={`${member.firstName} ${member.lastName}`} subtitle={member.memberNumber} />
        <main className="p-8">
          <MemberProfile member={member} onUpdated={handleUpdated} onDeleted={handleDeleted} />
        </main>
      </div>
    </div>
  )
}
