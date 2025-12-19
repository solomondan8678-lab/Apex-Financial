"use client"

import type React from "react"

import { useState } from "react"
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

import { Member } from "@/lib/mock-data"

interface AddMemberDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddMemberDialog({ open, onOpenChange }: AddMemberDialogProps) {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [initialDeposit, setInitialDeposit] = useState<number | string>("")
  const [receiptNumber, setReceiptNumber] = useState("")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    // basic client-side validation
    if (!firstName || !lastName || !email || !phone) {
      toast({ title: "Missing fields", description: "Please fill out all required fields." })
      return
    }

    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const newMember: Member = {
      id: String(Date.now()),
      firstName,
      lastName,
      email,
      phone,
      memberNumber: `MEM-${Math.floor(10000 + Math.random() * 90000)}`,
      joinDate: new Date().toISOString(),
      status: "active",
      savingsBalance: Number(initialDeposit) || 0,
      receiptNumber: receiptNumber || undefined,
      loanBalance: 0,
      sharesBalance: 0,
    }

    // Persist member to apex_members so other pages can react to it
    try {
      const rawM = localStorage.getItem("apex_members")
      const existingM = rawM ? JSON.parse(rawM) : []
      const nextM = [newMember, ...existingM]
      localStorage.setItem("apex_members", JSON.stringify(nextM))
      window.dispatchEvent(new CustomEvent("apex_members_updated"))
      // notification for UI
      window.dispatchEvent(new CustomEvent("apex_notification", { detail: { type: "member_added", message: `New member ${newMember.firstName} ${newMember.lastName} added`, time: new Date().toISOString(), memberId: newMember.id } }))
    } catch (e) {
      // ignore
    }

    // Record initial deposit as a transaction
    try {
      const txn = {
        id: `TXN-${Date.now()}`,
        memberId: newMember.id,
        type: "deposit",
        amount: Number(initialDeposit) || 0,
        date: new Date().toISOString(),
        status: "completed",
        description: "Initial deposit",
        receiptNumber: receiptNumber || undefined,
      }

      const raw = localStorage.getItem("apex_transactions")
      const existing = raw ? JSON.parse(raw) : []
      const next = [txn, ...existing]
      localStorage.setItem("apex_transactions", JSON.stringify(next))
      // notify transaction list to refresh
      window.dispatchEvent(new CustomEvent("apex_transactions_updated"))
      // notify members lists / savings overview to refresh
      window.dispatchEvent(new CustomEvent("apex_members_updated"))
    } catch (e) {
      // ignore
    }

    toast({ title: "Member Added", description: "New member has been successfully registered." })

    setIsSubmitting(false)
    onOpenChange(false)
    // reset
    setFirstName("")
    setLastName("")
    setEmail("")
    setPhone("")
    setInitialDeposit("")
    setReceiptNumber("")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Member</DialogTitle>
          <DialogDescription>Register a new member to the credit union</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="John" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Doe" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john.doe@email.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(555) 123-4567" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="initialDeposit">Initial Deposit</Label>
              <Input id="initialDeposit" type="number" value={initialDeposit as any} onChange={(e) => setInitialDeposit(e.target.value)} placeholder="100.00" step="0.01" min="0" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="receiptNumber">Receipt Number</Label>
              <Input id="receiptNumber" value={receiptNumber} onChange={(e) => setReceiptNumber(e.target.value)} placeholder="e.g. RCPT-12345" />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Adding..." : "Add Member"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
