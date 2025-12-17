"use client"

import React, { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Member, mockMembers } from "@/lib/mock-data"

interface EditMemberDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  member: Member
  onUpdated?: (m: Member) => void
  onDeleted?: (id: string) => void
}

export function EditMemberDialog({ open, onOpenChange, member, onUpdated, onDeleted }: EditMemberDialogProps) {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [firstName, setFirstName] = useState(member.firstName)
  const [lastName, setLastName] = useState(member.lastName)
  const [email, setEmail] = useState(member.email)
  const [phone, setPhone] = useState(member.phone)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    await new Promise((r) => setTimeout(r, 500))

    const updated: Member = {
      ...member,
      firstName,
      lastName,
      email,
      phone,
    }

    try {
      const raw = localStorage.getItem("apex_members")
      const base: Member[] = raw ? JSON.parse(raw) : mockMembers
      const next = base.map((m) => (String(m.id) === String(member.id) ? updated : m))
      // if member wasn't in base, add it
      if (!next.find((m) => String(m.id) === String(member.id))) {
        next.unshift(updated)
      }
      localStorage.setItem("apex_members", JSON.stringify(next))
      // notify other components
      window.dispatchEvent(new CustomEvent("apex_members_updated"))
    } catch (err) {
      // fallback: still call onUpdated
    }

    if (onUpdated) onUpdated(updated)
    toast({ title: "Member Updated", description: "Member details saved." })
    setIsSubmitting(false)
    onOpenChange(false)
  }

  const handleDelete = () => {
    // confirm
    if (!confirm("Are you sure you want to delete this member? This action cannot be undone.")) return

    try {
      const raw = localStorage.getItem("apex_members")
      const base: Member[] = raw ? JSON.parse(raw) : mockMembers
      const next = base.filter((m) => String(m.id) !== String(member.id))
      localStorage.setItem("apex_members", JSON.stringify(next))
      window.dispatchEvent(new CustomEvent("apex_members_updated"))
    } catch (e) {
      // ignore
    }

    if (onDeleted) onDeleted(String(member.id))
    toast({ title: "Member Deleted", description: "Member has been removed." })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Member</DialogTitle>
          <DialogDescription>Update member information</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
          </div>
          <DialogFooter>
            <div className="flex items-center justify-between w-full">
              <Button variant="destructive" type="button" onClick={handleDelete}>
                Delete
              </Button>
              <div className="space-x-2">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save"}
                </Button>
              </div>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
