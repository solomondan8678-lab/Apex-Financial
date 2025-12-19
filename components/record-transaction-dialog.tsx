"use client"

import type React from "react"

import { useEffect, useState } from "react"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Transaction } from "@/lib/mock-data"
import { formatDate } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { mockMembers, type Member } from "@/lib/mock-data"

interface RecordTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onTransactionRecorded?: (txn: Transaction) => void
}

export function RecordTransactionDialog({ open, onOpenChange, onTransactionRecorded }: RecordTransactionDialogProps) {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [members, setMembers] = useState<Member[]>(() => mockMembers)
  const [memberId, setMemberId] = useState<string>("")
  const [type, setType] = useState<string>("deposit")
  const [interest, setInterest] = useState<number | null>(null)
  const [amount, setAmount] = useState<number | string>("")
  const [description, setDescription] = useState("")
  const [receiptNumber, setReceiptNumber] = useState("")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // use controlled inputs rather than FormData
    const amt = Number(amount) || 0

    const newTxn: Transaction = {
      id: `TXN-${Date.now()}`,
      memberId: memberId || "",
      type: (type as Transaction["type"]) || "deposit",
      amount: amt,
      date: new Date().toISOString(),
      status: "completed",
      description: description || "",
      receiptNumber: receiptNumber || undefined,
    }

    // If interest supplied and loan payment, attach to description for now (could extend Transaction interface)
    if (type === "loan_payment" && interest) {
      newTxn.description = `${description} (Interest: ${interest}%)`
    }

    // notify parent if provided
    if (onTransactionRecorded) {
      onTransactionRecorded(newTxn)
    }

    // persist transaction to localStorage and notify listeners
    try {
      const raw = localStorage.getItem("apex_transactions")
      const existing = raw ? JSON.parse(raw) : []
      const next = [newTxn, ...existing]
  localStorage.setItem("apex_transactions", JSON.stringify(next))
  window.dispatchEvent(new CustomEvent("apex_transactions_updated"))
  window.dispatchEvent(new CustomEvent("apex_notification", { detail: { type: "transaction_recorded", message: `Transaction recorded (${newTxn.type}) for member ${newTxn.memberId}`, time: new Date().toISOString(), txnId: newTxn.id, memberId: newTxn.memberId } }))

      // update member balances for savings and shares immediately
      try {
        const rawM = localStorage.getItem("apex_members")
        const members = rawM ? JSON.parse(rawM) : []
        const idx = members.findIndex((m: any) => m.id === newTxn.memberId)
        if (idx !== -1) {
          if (newTxn.type === "deposit") {
            members[idx].savingsBalance = (members[idx].savingsBalance || 0) + Number(newTxn.amount || 0)
          }

          if (newTxn.type === "withdrawal") {
            members[idx].savingsBalance = Math.max(0, (members[idx].savingsBalance || 0) - Number(newTxn.amount || 0))
          }

          if (newTxn.type === "share_purchase") {
            members[idx].sharesBalance = (members[idx].sharesBalance || 0) + Number(newTxn.amount || 0)
          }

          // simple loan balance bookkeeping: reduce loanBalance on loan payment
          if (newTxn.type === "loan_payment") {
            members[idx].loanBalance = Math.max(0, (members[idx].loanBalance || 0) - Number(newTxn.amount || 0))
          }

          localStorage.setItem("apex_members", JSON.stringify(members))
          window.dispatchEvent(new CustomEvent("apex_members_updated"))
        }
      } catch (e) {
        // ignore
      }

      // update loans if loan payment
      if (newTxn.type === "loan_payment") {
        try {
          const rawL = localStorage.getItem("apex_loans")
          const loans = rawL ? JSON.parse(rawL) : []
          // find a loan for this member (best-effort)
          const loanIdx = loans.findIndex((ln: any) => ln.memberId === newTxn.memberId && ln.status === "active")
          if (loanIdx !== -1) {
            loans[loanIdx].remainingBalance = Math.max(0, Number(loans[loanIdx].remainingBalance || 0) - Number(newTxn.amount || 0))
            localStorage.setItem("apex_loans", JSON.stringify(loans))
            window.dispatchEvent(new CustomEvent("apex_loans_updated"))
          }
        } catch (e) {
          // ignore
        }
      }
    } catch (e) {
      // ignore
    }

    toast({
      title: "Transaction Recorded",
      description: "The transaction has been successfully processed.",
    })

    setIsSubmitting(false)
    onOpenChange(false)
  }

  // Load members from localStorage on mount and when dialog opens; subscribe to updates
  useEffect(() => {
    const loadMembers = () => {
      try {
        const raw = localStorage.getItem("apex_members")
        const parsed = raw ? JSON.parse(raw) : mockMembers
        setMembers(parsed)
        if ((!memberId || memberId === "") && parsed && parsed.length > 0) {
          setMemberId(parsed[0].id)
        }
      } catch (e) {
        setMembers(mockMembers)
        if ((!memberId || memberId === "") && mockMembers.length > 0) setMemberId(mockMembers[0].id)
      }
    }

    // initial load
    loadMembers()

    const handler = () => loadMembers()
    window.addEventListener("apex_members_updated", handler)
    window.addEventListener("storage", handler)

    return () => {
      window.removeEventListener("apex_members_updated", handler)
      window.removeEventListener("storage", handler)
    }
  }, [open, memberId])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Record Transaction</DialogTitle>
          <DialogDescription>Add a new transaction for a member</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="memberId">Select Member</Label>
              <select name="memberId" value={memberId} onChange={(e) => setMemberId(e.target.value)} className="w-full rounded border bg-transparent p-2">
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.firstName} {member.lastName} ({member.memberNumber})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Transaction Type</Label>
              <select name="type" value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded border bg-transparent p-2">
                <option value="deposit">Deposit</option>
                <option value="withdrawal">Withdrawal</option>
                <option value="loan_payment">Loan Payment</option>
                <option value="share_purchase">Share Purchase</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input id="amount" name="amount" type="number" value={amount as any} onChange={(e) => setAmount(e.target.value)} placeholder="100.00" step="0.01" min="0" required />
            </div>
            {type === "loan_payment" ? (
              <div className="space-y-2">
                <Label htmlFor="interest">Interest (%)</Label>
                <Input id="interest" name="interest" type="number" value={interest ?? ""} onChange={(e) => setInterest(Number(e.target.value))} placeholder="e.g. 5.5" step="0.01" />
              </div>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" name="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Transaction description" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="receiptNumber">Receipt Number</Label>
              <Input id="receiptNumber" name="receiptNumber" value={receiptNumber} onChange={(e) => setReceiptNumber(e.target.value)} placeholder="e.g. RCPT-12345" />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Processing..." : "Record Transaction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
