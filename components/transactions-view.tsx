"use client"

import { useEffect, useState } from "react"
import { mockTransactions as mockTxns, mockMembers } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"
import { RecordTransactionDialog } from "./record-transaction-dialog"
import { formatCurrency, formatDate } from "@/lib/utils"
import { useSearch } from "@/hooks/search-context"
import { Trash } from "lucide-react"

export function TransactionsView() {
  const [isRecordDialogOpen, setIsRecordDialogOpen] = useState(false)
  // Start with mock data so server and client initial render match.
  const [transactions, setTransactions] = useState(() => mockTxns)
  const [members, setMembers] = useState(() => mockMembers)

  useEffect(() => {
    // On mount, load persisted data from localStorage (client-only) and subscribe to updates.
    const load = () => {
      try {
        const raw = localStorage.getItem("apex_transactions")
        setTransactions(raw ? JSON.parse(raw) : mockTxns)
      } catch (e) {
        setTransactions(mockTxns)
      }

      try {
        const rawM = localStorage.getItem("apex_members")
        setMembers(rawM ? JSON.parse(rawM) : mockMembers)
      } catch (e) {
        setMembers(mockMembers)
      }
    }

    load()

    const handler = () => {
      load()
    }

    window.addEventListener("apex_transactions_updated", handler)
    window.addEventListener("storage", handler)
    return () => {
      window.removeEventListener("apex_transactions_updated", handler)
      window.removeEventListener("storage", handler)
    }
  }, [])

  const { query } = useSearch()

  const q = (query || "").toLowerCase()

  const filtered = transactions.filter((transaction: any) => {
    if (!q) return true
    const member = members.find((m: any) => m.id === transaction.memberId)
    return (
      transaction.id.toLowerCase().includes(q) ||
      String(transaction.description || "").toLowerCase().includes(q) ||
      String(transaction.type || "").toLowerCase().includes(q) ||
      (member && (`${member.firstName} ${member.lastName}`.toLowerCase().includes(q) || member.memberNumber.toLowerCase().includes(q)))
    )
  })

  function handleDelete(transaction: any) {
    const ok = window.confirm(`Delete transaction ${transaction.id}? This cannot be undone.`)
    if (!ok) return

    try {
      // remove transaction from storage
      const raw = localStorage.getItem("apex_transactions")
      const existing = raw ? JSON.parse(raw) : []
      const next = existing.filter((t: any) => t.id !== transaction.id)
      localStorage.setItem("apex_transactions", JSON.stringify(next))

      // update member balances for savings-related transactions
      if (transaction.type === "deposit" || transaction.type === "withdrawal") {
        try {
          const rawM = localStorage.getItem("apex_members")
          const members = rawM ? JSON.parse(rawM) : mockMembers
          const idx = members.findIndex((m: any) => m.id === transaction.memberId)
          if (idx !== -1) {
            const sign = transaction.type === "deposit" ? -1 : 1 // deleting a deposit reduces balance
            members[idx].savingsBalance = Math.max(0, (members[idx].savingsBalance || 0) + sign * Number(transaction.amount || 0))
            localStorage.setItem("apex_members", JSON.stringify(members))
            window.dispatchEvent(new CustomEvent("apex_members_updated"))
          }
        } catch (e) {
          // ignore
        }
      }

      // update loans if loan payment
      if (transaction.type === "loan_payment") {
        try {
          const rawL = localStorage.getItem("apex_loans")
          const loans = rawL ? JSON.parse(rawL) : []
          // find a loan for this member (best-effort)
          const loanIdx = loans.findIndex((ln: any) => ln.memberId === transaction.memberId && ln.status === "active")
          if (loanIdx !== -1) {
            loans[loanIdx].remainingBalance = Number(loans[loanIdx].remainingBalance || 0) + Number(transaction.amount || 0)
            localStorage.setItem("apex_loans", JSON.stringify(loans))
            window.dispatchEvent(new CustomEvent("apex_loans_updated"))
          }
        } catch (e) {
          // ignore
        }
      }

      // notify transaction list to refresh
      window.dispatchEvent(new CustomEvent("apex_transactions_updated"))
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
              <CardTitle>All Transactions</CardTitle>
              <CardDescription>Complete transaction history across all members</CardDescription>
            </div>
            <Button onClick={() => setIsRecordDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Record Transaction
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Transaction ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Member</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Receipt #</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Type</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Description</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Amount</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((transaction: any) => {
                  const member = members.find((m: any) => m.id === transaction.memberId)
                  return (
                    <tr key={transaction.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="px-4 py-4 text-sm font-medium text-foreground">{transaction.id}</td>
                        <td className="px-4 py-4 text-sm text-foreground">
                          {member ? `${member.firstName} ${member.lastName}` : "Unknown"}
                        </td>
                        <td className="px-4 py-4 text-sm text-muted-foreground">{transaction.receiptNumber || "—"}</td>
                      <td className="px-4 py-4 text-sm text-muted-foreground capitalize">
                        {String(transaction.type).replace("_", " ")}
                      </td>
                      <td className="px-4 py-4 text-sm text-muted-foreground">{transaction.description}</td>
                      <td className="px-4 py-4">
                        <span className={`text-sm font-semibold ${transaction.type === "withdrawal" ? "text-destructive" : "text-secondary"}`}>
                          {transaction.type === "withdrawal" ? "-" : "+"}{formatCurrency(transaction.amount)}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-muted-foreground">{formatDate(transaction.date)}</td>
                      <td className="px-4 py-4">
                        <Badge
                          variant={
                            transaction.status === "completed"
                              ? "default"
                              : transaction.status === "pending"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {transaction.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(transaction)}>
                            <Trash className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      <RecordTransactionDialog open={isRecordDialogOpen} onOpenChange={setIsRecordDialogOpen} />
    </>
  )
}
