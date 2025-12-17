"use client"

import { useEffect, useState } from "react"
import { mockLoans as mockLn, mockMembers as mockMs, mockTransactions as mockTxns, type Loan } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, DollarSign, AlertCircle, CheckCircle, Plus } from "lucide-react"
import { Pie, PieChart, ResponsiveContainer, Cell, Legend, Tooltip } from "recharts"
import { formatCurrency, formatDate } from "@/lib/utils"
import { AddLoanDialog } from "./add-loan-dialog"
import { useSearch } from "@/hooks/search-context"
import { Button as Btn } from "@/components/ui/button"
import { Trash } from "lucide-react"

export function LoansOverview() {
  const [loans, setLoans] = useState<Loan[]>(() => {
    // Initialize with mock loans so server and client initial render match.
    // Persisted loans will be loaded on mount via useEffect.
    return mockLn
  })

  const [members, setMembers] = useState(() => {
    return mockMs
  })

  const [transactions, setTransactions] = useState(() => {
    return mockTxns
  })

  useEffect(() => {
    const handler = () => {
      try {
        const raw = localStorage.getItem("apex_loans")
        setLoans(raw ? JSON.parse(raw) : mockLn)
      } catch (e) {
        setLoans(mockLn)
      }

      try {
        const rawM = localStorage.getItem("apex_members")
        setMembers(rawM ? JSON.parse(rawM) : mockMs)
      } catch (e) {
        setMembers(mockMs)
      }

      try {
        const rawT = localStorage.getItem("apex_transactions")
        setTransactions(rawT ? JSON.parse(rawT) : mockTxns)
      } catch (e) {
        setTransactions(mockTxns)
      }
    }

    window.addEventListener("apex_loans_updated", handler)
    window.addEventListener("apex_members_updated", handler)
    window.addEventListener("apex_transactions_updated", handler)
    window.addEventListener("storage", handler)
    return () => {
      window.removeEventListener("apex_loans_updated", handler)
      window.removeEventListener("apex_members_updated", handler)
      window.removeEventListener("apex_transactions_updated", handler)
      window.removeEventListener("storage", handler)
    }
  }, [])

  const { query } = useSearch()
  const q = (query || "").toLowerCase()

  const filteredLoans = loans.filter((loan) => {
    if (!q) return true
    const member = members.find((m: any) => m.id === loan.memberId)
    return (
      loan.id.toLowerCase().includes(q) ||
      (member && (`${member.firstName} ${member.lastName}`.toLowerCase().includes(q) || member.memberNumber.toLowerCase().includes(q)))
    )
  })

  const totalLoanAmount = loans.reduce((sum, l) => sum + l.amount, 0)
  const totalOutstanding = loans.reduce((sum, l) => sum + l.remainingBalance, 0)
  const activeLoans = loans.filter((l) => l.status === "active").length
  const completedLoans = loans.filter((l) => l.status === "completed").length
  const overdueLoans = loans.filter((l) => l.status === "overdue").length

  const loanPayments = transactions.filter((t: any) => t.type === "loan_payment" && t.status === "completed")
  const totalPaymentsReceived = loanPayments.reduce((sum: number, t: any) => sum + t.amount, 0)

  // Chart data for loan distribution
  const pieData = [
    { name: "Active", value: activeLoans, color: "hsl(var(--primary))" },
    { name: "Completed", value: completedLoans, color: "hsl(var(--secondary))" },
    { name: "Overdue", value: overdueLoans, color: "hsl(var(--destructive))" },
  ]

  const [isLoanDialogOpen, setIsLoanDialogOpen] = useState(false)

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Total Loans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(totalLoanAmount)}</p>
            <p className="mt-2 text-sm text-muted-foreground">{loans.length} loans issued</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-secondary" />
              Outstanding
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(totalOutstanding)}</p>
            <p className="mt-2 text-sm text-muted-foreground">Remaining balance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-secondary" />
              Active Loans
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{activeLoans}</p>
            <p className="mt-2 text-sm text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Overdue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{overdueLoans}</p>
            <p className="mt-2 text-sm text-muted-foreground">Needs attention</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Loan Distribution</CardTitle>
            <CardDescription>Breakdown by loan status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={80} fill="#8884d8" dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Loan Payments</CardTitle>
            <CardDescription>Latest payment transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loanPayments.slice(0, 5).map((payment: any) => {
                const member = members.find((m: any) => m.id === payment.memberId)
                return (
                  <div key={payment.id} className="flex items-center justify-between border-b border-border pb-3 last:border-0">
                    <div>
                      <p className="font-medium text-foreground">{member ? `${member.firstName} ${member.lastName}` : "Unknown"}</p>
                      <p className="text-sm text-muted-foreground">{payment.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-secondary">{formatCurrency(payment.amount)}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(payment.date)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Loans</CardTitle>
              <CardDescription>Complete loan portfolio details</CardDescription>
            </div>
            <Button onClick={() => setIsLoanDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              New Loan Application
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredLoans.map((loan: any) => {
              const member = members.find((m: any) => m.id === loan.memberId)
              const percentPaid = ((loan.amount - loan.remainingBalance) / loan.amount) * 100

              return (
                <div key={loan.id} className="border border-border rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="font-semibold text-lg text-foreground">{member ? `${member.firstName} ${member.lastName}` : "Unknown Member"}</p>
                        <p className="text-sm text-muted-foreground">{loan.id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={loan.status === "active" ? "default" : loan.status === "completed" ? "secondary" : "destructive"}>{loan.status}</Badge>
                      <Btn variant="ghost" size="sm" onClick={() => {
                        const ok = window.confirm(`Delete loan ${loan.id}? This will remove the loan and adjust member balances.`)
                        if (!ok) return
                        try {
                          const raw = localStorage.getItem("apex_loans")
                          const existing = raw ? JSON.parse(raw) : []
                          const next = existing.filter((l: any) => l.id !== loan.id)
                          localStorage.setItem("apex_loans", JSON.stringify(next))
                          // reduce member loanBalance
                          try {
                            const rawM = localStorage.getItem("apex_members")
                            const members = rawM ? JSON.parse(rawM) : []
                            const idx = members.findIndex((m: any) => m.id === loan.memberId)
                            if (idx !== -1) {
                              members[idx].loanBalance = Math.max(0, (members[idx].loanBalance || 0) - Number(loan.amount || 0))
                              localStorage.setItem("apex_members", JSON.stringify(members))
                              window.dispatchEvent(new CustomEvent("apex_members_updated"))
                            }
                          } catch (e) {}

                          // remove related transactions that reference this loan id in description
                          try {
                            const rawT = localStorage.getItem("apex_transactions")
                            const txns = rawT ? JSON.parse(rawT) : []
                            const nextT = txns.filter((t: any) => !(t.description && String(t.description).includes(loan.id)))
                            localStorage.setItem("apex_transactions", JSON.stringify(nextT))
                            window.dispatchEvent(new CustomEvent("apex_transactions_updated"))
                          } catch (e) {}

                          window.dispatchEvent(new CustomEvent("apex_loans_updated"))
                        } catch (e) {
                          // ignore
                        }
                      }}>
                        <Trash className="h-4 w-4 text-destructive" />
                      </Btn>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Loan Amount</p>
                      <p className="text-sm font-semibold text-foreground">{formatCurrency(loan.amount)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Remaining</p>
                      <p className="text-sm font-semibold text-foreground">{formatCurrency(loan.remainingBalance)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Interest Rate</p>
                      <p className="text-sm font-semibold text-foreground">{loan.interestRate}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Monthly Payment</p>
                      <p className="text-sm font-semibold text-foreground">{formatCurrency(loan.monthlyPayment)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Term</p>
                      <p className="text-sm font-semibold text-foreground">{loan.term} months</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Repayment Progress</span>
                      <span className="font-medium text-foreground">{percentPaid.toFixed(1)}%</span>
                    </div>
                    <Progress value={percentPaid} className="h-2" />
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-border text-sm">
                    <div>
                      <span className="text-muted-foreground">Start Date: </span>
                      <span className="text-foreground">{formatDate(loan.startDate)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">End Date: </span>
                      <span className="text-foreground">{formatDate(loan.endDate)}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <AddLoanDialog open={isLoanDialogOpen} onOpenChange={setIsLoanDialogOpen} />
    </div>
  )
}
