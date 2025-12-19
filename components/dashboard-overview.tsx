"use client"

import usePersistedList from "@/hooks/use-persisted-list"
import { mockMembers, mockTransactions, mockLoans } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, DollarSign, ArrowUpRight, ArrowDownRight, Activity } from "lucide-react"
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"
import { formatCurrency, formatDate } from "@/lib/utils"

export function DashboardOverview() {
  const { list: members } = usePersistedList("apex_members", mockMembers, "apex_members_updated")
  const { list: transactions } = usePersistedList("apex_transactions", mockTransactions, "apex_transactions_updated")
  const { list: loans } = usePersistedList("apex_loans", mockLoans, "apex_loans_updated")

  const totalMembers = members.length
  const activeMembers = members.filter((m) => m.status === "active").length
  const totalSavings = members.reduce((sum, m) => sum + Number(m.savingsBalance || 0), 0)
  const totalLoans = loans.reduce((sum, l) => sum + Number(l.remainingBalance || 0), 0)

  const todayTransactions = transactions.filter((t) => new Date(t.date).toDateString() === new Date().toDateString())
  const todayDeposits = todayTransactions.filter((t) => t.type === "deposit").reduce((sum, t) => sum + Number(t.amount || 0), 0)
  const todayWithdrawals = todayTransactions.filter((t) => t.type === "withdrawal").reduce((sum, t) => sum + Number(t.amount || 0), 0)

  // Mock chart data
  const chartData = [
    { date: "Dec 10", deposits: 4200, withdrawals: 2400, loans: 3100 },
    { date: "Dec 11", deposits: 3800, withdrawals: 2100, loans: 2800 },
    { date: "Dec 12", deposits: 5100, withdrawals: 2800, loans: 3400 },
    { date: "Dec 13", deposits: 4600, withdrawals: 2200, loans: 2900 },
    { date: "Dec 14", deposits: 5400, withdrawals: 3100, loans: 3600 },
    { date: "Dec 15", deposits: 4900, withdrawals: 2600, loans: 3200 },
    { date: "Dec 16", deposits: 5200, withdrawals: 2900, loans: 3500 },
  ]

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Active Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{activeMembers}</p>
            <p className="text-sm text-secondary mt-1">+{totalMembers - activeMembers} total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-secondary" />
              Total Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(totalSavings + totalLoans, { minimumFractionDigits: 0 })}</p>
            <p className="text-sm text-muted-foreground mt-1">Combined assets</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ArrowUpRight className="h-5 w-5 text-secondary" />
              Today's Deposits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(todayDeposits)}</p>
            <p className="text-sm text-muted-foreground mt-1">
              {todayTransactions.filter((t) => t.type === "deposit").length} transactions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ArrowDownRight className="h-5 w-5 text-destructive" />
              Today's Withdrawals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(todayWithdrawals)}</p>
            <p className="text-sm text-muted-foreground mt-1">
              {todayTransactions.filter((t) => t.type === "withdrawal").length} transactions
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction Activity</CardTitle>
          <CardDescription>Daily transaction trends over the past week</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorDeposits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorWithdrawals" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorLoans" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Area
                type="monotone"
                dataKey="deposits"
                stroke="hsl(var(--secondary))"
                fillOpacity={1}
                fill="url(#colorDeposits)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="withdrawals"
                stroke="hsl(var(--destructive))"
                fillOpacity={1}
                fill="url(#colorWithdrawals)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="loans"
                stroke="hsl(var(--primary))"
                fillOpacity={1}
                fill="url(#colorLoans)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Latest financial activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockTransactions.slice(0, 5).map((transaction) => {
                const member = mockMembers.find((m) => m.id === transaction.memberId)
                return (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between border-b border-border pb-3 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-full ${
                          transaction.type === "withdrawal" ? "bg-destructive/10" : "bg-secondary/10"
                        }`}
                      >
                        {transaction.type === "withdrawal" ? (
                          <ArrowDownRight className="h-4 w-4 text-destructive" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4 text-secondary" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {member ? `${member.firstName} ${member.lastName}` : "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground">{transaction.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                              <p
                                className={`text-sm font-semibold ${transaction.type === "withdrawal" ? "text-destructive" : "text-secondary"}`}
                              >
                                {transaction.type === "withdrawal" ? "-" : "+"}{formatCurrency(transaction.amount)}
                              </p>
                              <p className="text-xs text-muted-foreground">{formatDate(transaction.date)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Loans Summary</CardTitle>
            <CardDescription>Current loan portfolio status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockLoans.slice(0, 3).map((loan) => {
                const member = mockMembers.find((m) => m.id === loan.memberId)
                const percentPaid = ((loan.amount - loan.remainingBalance) / loan.amount) * 100
                return (
                  <div key={loan.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {member ? `${member.firstName} ${member.lastName}` : "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground">{loan.id}</p>
                      </div>
                              <span className="text-sm font-semibold text-foreground">{formatCurrency(loan.remainingBalance, { minimumFractionDigits: 0 })}</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${percentPaid}%` }} />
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
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Quick Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">New Members This Month</p>
              <p className="text-2xl font-bold text-foreground">12</p>
              <p className="text-xs text-secondary">+24% from last month</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Transaction Volume</p>
              <p className="text-2xl font-bold text-foreground">{mockTransactions.length}</p>
              <p className="text-xs text-secondary">+8% from last week</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Average Account Balance</p>
                <p className="text-3xl font-bold text-foreground">{formatCurrency(totalSavings / activeMembers, { minimumFractionDigits: 0 })}</p>
              <p className="text-xs text-secondary">Per active member</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
