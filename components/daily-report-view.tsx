"use client"

import { mockMembers, mockTransactions, mockLoans } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, Printer, Calendar } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function DailyReportView() {
  const { toast } = useToast()
  const today = new Date()
  const todayStr = today.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })

  // Calculate daily statistics
  const todayTransactions = mockTransactions.filter((t) => new Date(t.date).toDateString() === today.toDateString())
  const totalDeposits = todayTransactions
    .filter((t) => t.type === "deposit" && t.status === "completed")
    .reduce((sum, t) => sum + t.amount, 0)
  const depositCount = todayTransactions.filter((t) => t.type === "deposit").length

  const totalWithdrawals = todayTransactions
    .filter((t) => t.type === "withdrawal" && t.status === "completed")
    .reduce((sum, t) => sum + t.amount, 0)
  const withdrawalCount = todayTransactions.filter((t) => t.type === "withdrawal").length

  const loanPayments = todayTransactions
    .filter((t) => t.type === "loan_payment" && t.status === "completed")
    .reduce((sum, t) => sum + t.amount, 0)
  const loanPaymentCount = todayTransactions.filter((t) => t.type === "loan_payment").length

  const newMembers = mockMembers.filter((m) => new Date(m.joinDate).toDateString() === today.toDateString())

  const totalSavings = mockMembers.reduce((sum, m) => sum + m.savingsBalance, 0)
  const totalLoans = mockLoans.reduce((sum, l) => sum + l.remainingBalance, 0)
  const totalShares = mockMembers.reduce((sum, m) => sum + m.sharesBalance, 0)

  const netCashFlow = totalDeposits - totalWithdrawals + loanPayments

  return (
    <div className="space-y-6">
      <Card className="border-l-4 border-l-primary">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Daily Financial Report</CardTitle>
              <CardDescription className="flex items-center gap-2 mt-1">
                <Calendar className="h-4 w-4" />
                {todayStr}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => {
                // Use in-window print to avoid popup blockers
                try {
                  window.print()
                } catch (e) {
                  // ignore errors from print
                }
              }}>
                <Printer className="mr-2 h-4 w-4" />
                Print
              </Button>
              <Button onClick={() => {
                // Simulate export to PDF (frontend-only) to avoid popups and external deps
                toast({
                  title: "PDF export simulated",
                  description: "This demo runs frontend-only. Use your browser's Print dialog and choose 'Save as PDF' to export.",
                })
              }}>
                <Download className="mr-2 h-4 w-4" />
                Export PDF
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Deposits</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-secondary">
              ${totalDeposits.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-muted-foreground mt-1">{depositCount} transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Withdrawals</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-destructive">
              ${totalWithdrawals.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-muted-foreground mt-1">{withdrawalCount} transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Loan Payments</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">
              ${loanPayments.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-muted-foreground mt-1">{loanPaymentCount} payments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">New Members</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{newMembers.length}</p>
            <p className="text-sm text-muted-foreground mt-1">Registered today</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction Summary</CardTitle>
          <CardDescription>Breakdown of today's financial activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <p className="font-medium text-foreground">Total Deposits</p>
                <p className="text-sm text-muted-foreground">{depositCount} transactions</p>
              </div>
              <p className="text-lg font-bold text-secondary">
                +${totalDeposits.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <p className="font-medium text-foreground">Total Withdrawals</p>
                <p className="text-sm text-muted-foreground">{withdrawalCount} transactions</p>
              </div>
              <p className="text-lg font-bold text-destructive">
                -${totalWithdrawals.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <p className="font-medium text-foreground">Loan Payments Received</p>
                <p className="text-sm text-muted-foreground">{loanPaymentCount} payments</p>
              </div>
              <p className="text-lg font-bold text-primary">
                +${loanPayments.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="flex items-center justify-between pt-3 bg-muted/30 -mx-6 px-6 py-4 rounded-lg">
              <div>
                <p className="font-semibold text-foreground">Net Cash Flow</p>
                <p className="text-sm text-muted-foreground">Total inflow minus outflow</p>
              </div>
              <p className={`text-2xl font-bold ${netCashFlow >= 0 ? "text-secondary" : "text-destructive"}`}>
                {netCashFlow >= 0 ? "+" : ""}${netCashFlow.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Balance Sheet Summary</CardTitle>
          <CardDescription>Current financial position as of {todayStr}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Total Savings</p>
              <p className="text-2xl font-bold text-foreground">
                ${totalSavings.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Outstanding Loans</p>
              <p className="text-2xl font-bold text-foreground">
                ${totalLoans.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Total Shares</p>
              <p className="text-2xl font-bold text-foreground">
                ${totalShares.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transaction Details</CardTitle>
          <CardDescription>Complete list of today's transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Time</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Member</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Type</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Description</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-foreground">Amount</th>
                </tr>
              </thead>
              <tbody>
                {todayTransactions.length > 0 ? (
                  todayTransactions.map((transaction) => {
                    const member = mockMembers.find((m) => m.id === transaction.memberId)
                    return (
                      <tr key={transaction.id} className="border-b border-border">
                        <td className="px-4 py-3 text-sm text-muted-foreground">
                          {new Date(transaction.date).toLocaleTimeString()}
                        </td>
                        <td className="px-4 py-3 text-sm text-foreground">
                          {member ? `${member.firstName} ${member.lastName}` : "Unknown"}
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground capitalize">
                          {transaction.type.replace("_", " ")}
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{transaction.description}</td>
                        <td className="px-4 py-3 text-right">
                          <span
                            className={`text-sm font-semibold ${transaction.type === "withdrawal" ? "text-destructive" : "text-secondary"}`}
                          >
                            {transaction.type === "withdrawal" ? "-" : "+"}$
                            {transaction.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      No transactions recorded for today
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-muted/30">
        <CardContent className="py-6">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Report generated on</p>
            <p className="text-lg font-semibold text-foreground mt-1">
              {today.toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" })}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Apex Financial Cooperative Credit Union - Management System
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
