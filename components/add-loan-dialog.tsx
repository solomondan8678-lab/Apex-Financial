"use client"

import React, { useEffect, useState } from "react"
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
import { mockMembers, type Loan, type Transaction } from "@/lib/mock-data"
import { useToast } from "@/hooks/use-toast"

interface AddLoanDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onLoanCreated?: (loan: Loan) => void
}

export function AddLoanDialog({ open, onOpenChange, onLoanCreated }: AddLoanDialogProps) {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [members, setMembers] = useState(() => mockMembers)
  const [memberId, setMemberId] = useState<string>("")
  const [amount, setAmount] = useState<number | string>("")
  const [interestRate, setInterestRate] = useState<number | string>("")
  const [term, setTerm] = useState<number | string>("")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    await new Promise((r) => setTimeout(r, 500))

    const amt = Number(amount) || 0
    const ir = Number(interestRate) || 0
    const tm = Number(term) || 0
    const monthly = tm > 0 ? +(amt * (1 + ir / 100) / tm).toFixed(2) : 0

    const loan: Loan = {
      id: `LN-${Date.now()}`,
      memberId: memberId,
      amount: amt,
      interestRate: ir,
      term: tm,
      monthlyPayment: monthly,
      remainingBalance: amt,
      status: "active",
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + tm * 24 * 30 * 24 * 60 * 60 * 1000).toISOString(),
    }

    try {
      const raw = localStorage.getItem("apex_loans")
      const existing = raw ? JSON.parse(raw) : []
      const next = [loan, ...existing]
      localStorage.setItem("apex_loans", JSON.stringify(next))
      window.dispatchEvent(new CustomEvent("apex_loans_updated"))
      window.dispatchEvent(new CustomEvent("apex_notification", { detail: { type: "loan_application", message: `Loan application created for member ${memberId}`, time: new Date().toISOString(), loanId: loan.id, memberId } }))
    } catch (e) {
      // ignore
    }

    // also record a loan application transaction and update member loan balance
    try {
      const txn: Transaction = {
        id: `TXN-${Date.now()}`,
        memberId: memberId,
        type: "loan_application",
        amount: amt,
        date: new Date().toISOString(),
        status: "pending",
        description: `Loan application ${loan.id}`,
      }

      const rawT = localStorage.getItem("apex_transactions")
      const existingT = rawT ? JSON.parse(rawT) : []
      const nextT = [txn, ...existingT]
      localStorage.setItem("apex_transactions", JSON.stringify(nextT))
      window.dispatchEvent(new CustomEvent("apex_transactions_updated"))
      window.dispatchEvent(new CustomEvent("apex_notification", { detail: { type: "loan_application_txn", message: `Loan application transaction recorded for member ${memberId}`, time: new Date().toISOString(), txnId: txn.id, memberId } }))
    } catch (e) {
      // ignore
    }

    // bump the member's loanBalance (best-effort)
    try {
      const rawM = localStorage.getItem("apex_members")
      const members = rawM ? JSON.parse(rawM) : []
      const idx = members.findIndex((m: any) => m.id === memberId)
      if (idx !== -1) {
        members[idx].loanBalance = (members[idx].loanBalance || 0) + amt
        localStorage.setItem("apex_members", JSON.stringify(members))
        window.dispatchEvent(new CustomEvent("apex_members_updated"))
      }
    } catch (e) {
      // ignore
    }

    if (onLoanCreated) onLoanCreated(loan)

    toast({ title: "Loan application created", description: "The loan application has been recorded." })

    setIsSubmitting(false)
    onOpenChange(false)
    setAmount("")
    setInterestRate("")
    setTerm("")
  }

  // Load persisted members on mount and when dialog is opened; subscribe to updates.
  useEffect(() => {
    const loadMembers = () => {
      try {
        const raw = localStorage.getItem("apex_members")
        const parsed = raw ? JSON.parse(raw) : mockMembers
        setMembers(parsed)
        // if no member selected yet, pick the first
        if (!memberId && parsed && parsed.length > 0) {
          setMemberId(parsed[0].id)
        }
      } catch (e) {
        setMembers(mockMembers)
        if (!memberId && mockMembers.length > 0) setMemberId(mockMembers[0].id)
      }
    }

    // load initially
    loadMembers()

    const handler = () => loadMembers()
    window.addEventListener("apex_members_updated", handler)
    window.addEventListener("storage", handler)

    return () => {
      window.removeEventListener("apex_members_updated", handler)
      window.removeEventListener("storage", handler)
    }
  }, [open])

  // ensure when members change and no memberId is selected, set a default
  useEffect(() => {
    if ((!memberId || memberId === "") && members && members.length > 0) {
      setMemberId(members[0].id)
    }
  }, [members, memberId])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>New Loan Application</DialogTitle>
          <DialogDescription>Record a new loan application for a member</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="member">Member</Label>
              <select name="member" value={memberId} onChange={(e) => setMemberId(e.target.value)} className="w-full rounded border bg-transparent p-2">
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.firstName} {m.lastName} ({m.memberNumber})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input id="amount" value={amount as any} onChange={(e) => setAmount(e.target.value)} placeholder="10000" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="interestRate">Interest Rate (%)</Label>
              <Input id="interestRate" value={interestRate as any} onChange={(e) => setInterestRate(e.target.value)} placeholder="5.5" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="term">Term (months)</Label>
              <Input id="term" value={term as any} onChange={(e) => setTerm(e.target.value)} placeholder="12" required />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Loan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
