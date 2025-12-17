"use client"

import { useEffect, useState } from "react"
import { mockMembers as mockMs, mockTransactions as mockTxns, type Member, type Transaction } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Wallet, ArrowUpRight, ArrowDownRight } from "lucide-react"
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { formatCurrency, formatDate } from "@/lib/utils"
import { useSearch } from "@/hooks/search-context"
import { Button } from "@/components/ui/button"
import { Trash } from "lucide-react"

export function SavingsOverview() {
  const [members, setMembers] = useState<Member[]>(() => {
    // Start with mock data to keep server and client markup identical on first render.
    // Real persisted members (if any) will be loaded in the effect below.
    return mockMs
  })

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    // Initialize with mock transactions; persisted transactions are loaded on mount.
    return mockTxns
  })

  useEffect(() => {
    const handler = () => {
      try {
        const raw = localStorage.getItem("apex_members")
        setMembers(raw ? JSON.parse(raw) : mockMs)
      } catch (e) {
        setMembers(mockMs)
      }

      try {
        const raw = localStorage.getItem("apex_transactions")
        setTransactions(raw ? JSON.parse(raw) : mockTxns)
      } catch (e) {
        setTransactions(mockTxns)
      }
    }

    window.addEventListener("apex_members_updated", handler)
    window.addEventListener("apex_transactions_updated", handler)
    window.addEventListener("storage", handler)
    return () => {
      window.removeEventListener("apex_members_updated", handler)
      window.removeEventListener("apex_transactions_updated", handler)
      window.removeEventListener("storage", handler)
    }
  }, [])

  const savingsTransactions = transactions.filter((t) => t.type === "deposit" || t.type === "withdrawal")
  const totalSavings = members.reduce((sum, m) => sum + (m.savingsBalance || 0), 0)
  const averageSavings = members.length ? totalSavings / members.length : 0

  const totalDeposits = transactions.filter((t) => t.type === "deposit" && t.status === "completed").reduce((sum, t) => sum + t.amount, 0)
  const totalWithdrawals = transactions.filter((t) => t.type === "withdrawal" && t.status === "completed").reduce((sum, t) => sum + t.amount, 0)

  // Mock chart data for savings growth (keep as-is)
  const chartData = [
    { month: "Jul", amount: 75000 },
    { month: "Aug", amount: 78000 },
    { month: "Sep", amount: 76500 },
    { month: "Oct", amount: 79500 },
    { month: "Nov", amount: 81000 },
    { month: "Dec", amount: 83546.5 },
  ]

  const { query } = useSearch()
  const q = (query || "").toLowerCase()

  const filteredMembers = members.filter((m) => {
    if (!q) return true
    return (
      m.firstName.toLowerCase().includes(q) ||
      m.lastName.toLowerCase().includes(q) ||
      m.email?.toLowerCase().includes(q) ||
      m.memberNumber.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary" />
              Total Savings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(totalSavings)}</p>
            <p className="mt-2 text-sm text-muted-foreground">Across all members</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ArrowUpRight className="h-5 w-5 text-secondary" />
              Total Deposits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(totalDeposits)}</p>
            <p className="mt-2 text-sm text-muted-foreground">This period</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ArrowDownRight className="h-5 w-5 text-destructive" />
              Total Withdrawals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(totalWithdrawals)}</p>
            <p className="mt-2 text-sm text-muted-foreground">This period</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Savings Growth</CardTitle>
          <CardDescription>Total savings balance over the past 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(value) => `${formatCurrency(value)}`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
              />
              <Line type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Member Savings Balances</CardTitle>
          <CardDescription>Individual savings account balances</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Member</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Member #</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Savings Balance</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Last Activity</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member) => {
                  const lastTransaction = savingsTransactions.find((t) => t.memberId === member.id)
                  return (
                    <tr key={member.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-4 text-sm font-medium text-foreground">
                        {member.firstName} {member.lastName}
                      </td>
                      <td className="px-4 py-4 text-sm text-muted-foreground">{member.memberNumber}</td>
                      <td className="px-4 py-4">
                        <span className="text-sm font-semibold text-foreground">{formatCurrency(member.savingsBalance || 0)}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                            member.status === "active"
                              ? "bg-secondary/10 text-secondary"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {member.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-muted-foreground">{lastTransaction ? formatDate(lastTransaction.date) : "No activity"}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Deposits</CardTitle>
            <CardDescription>Latest deposit transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {transactions
                .filter((t) => t.type === "deposit")
                .slice(0, 5)
                .map((transaction) => {
                  const member = members.find((m) => m.id === transaction.memberId)
                  return (
                    <div key={transaction.id} className="flex items-center justify-between border-b border-border pb-3 last:border-0">
                      <div>
                        <p className="font-medium text-foreground">{member ? `${member.firstName} ${member.lastName}` : "Unknown"}</p>
                        <p className="text-sm text-muted-foreground">{transaction.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-secondary">+{formatCurrency(transaction.amount)}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(transaction.date)}</p>
                        <div className="mt-2 flex justify-end">
                          <Button variant="ghost" size="sm" onClick={() => {
                            const ok = window.confirm(`Delete transaction ${transaction.id}? This will reverse the deposit.`)
                            if (!ok) return
                            try {
                              const raw = localStorage.getItem("apex_transactions")
                              const existing = raw ? JSON.parse(raw) : []
                              const next = existing.filter((t: any) => t.id !== transaction.id)
                              localStorage.setItem("apex_transactions", JSON.stringify(next))

                              // reverse member savings balance
                              try {
                                const rawM = localStorage.getItem("apex_members")
                                const ms = rawM ? JSON.parse(rawM) : []
                                const idx = ms.findIndex((m: any) => m.id === transaction.memberId)
                                if (idx !== -1) {
                                  ms[idx].savingsBalance = Math.max(0, (ms[idx].savingsBalance || 0) - Number(transaction.amount || 0))
                                  localStorage.setItem("apex_members", JSON.stringify(ms))
                                  window.dispatchEvent(new CustomEvent("apex_members_updated"))
                                }
                              } catch (e) {
                                // ignore
                              }

                              window.dispatchEvent(new CustomEvent("apex_transactions_updated"))
                            } catch (e) {}
                          }}>
                            <Trash className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Withdrawals</CardTitle>
            <CardDescription>Latest withdrawal transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {transactions
                .filter((t) => t.type === "withdrawal")
                .slice(0, 5)
                .map((transaction) => {
                  const member = members.find((m) => m.id === transaction.memberId)
                  return (
                    <div key={transaction.id} className="flex items-center justify-between border-b border-border pb-3 last:border-0">
                      <div>
                        <p className="font-medium text-foreground">{member ? `${member.firstName} ${member.lastName}` : "Unknown"}</p>
                        <p className="text-sm text-muted-foreground">{transaction.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-destructive">-{formatCurrency(transaction.amount)}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(transaction.date)}</p>
                        <div className="mt-2 flex justify-end">
                          <Button variant="ghost" size="sm" onClick={() => {
                            const ok = window.confirm(`Delete transaction ${transaction.id}? This will reverse the withdrawal.`)
                            if (!ok) return
                            try {
                              const raw = localStorage.getItem("apex_transactions")
                              const existing = raw ? JSON.parse(raw) : []
                              const next = existing.filter((t: any) => t.id !== transaction.id)
                              localStorage.setItem("apex_transactions", JSON.stringify(next))

                              // reverse member savings balance (add back)
                              try {
                                const rawM = localStorage.getItem("apex_members")
                                const ms = rawM ? JSON.parse(rawM) : []
                                const idx = ms.findIndex((m: any) => m.id === transaction.memberId)
                                if (idx !== -1) {
                                  ms[idx].savingsBalance = (ms[idx].savingsBalance || 0) + Number(transaction.amount || 0)
                                  localStorage.setItem("apex_members", JSON.stringify(ms))
                                  window.dispatchEvent(new CustomEvent("apex_members_updated"))
                                }
                              } catch (e) {
                                // ignore
                              }

                              window.dispatchEvent(new CustomEvent("apex_transactions_updated"))
                            } catch (e) {}
                          }}>
                            <Trash className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
