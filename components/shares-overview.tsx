"use client"

import { mockMembers, mockTransactions } from "@/lib/mock-data"
import { useEffect, useState } from "react"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Trash } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, Users, TrendingUp, DollarSign } from "lucide-react"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts"

export function SharesOverview() {
  const [members, setMembers] = useState(() => mockMembers)
  const [transactions, setTransactions] = useState(() => mockTransactions)

  useEffect(() => {
    const handler = () => {
      try {
        const rawM = localStorage.getItem("apex_members")
        setMembers(rawM ? JSON.parse(rawM) : mockMembers)
      } catch (e) {
        setMembers(mockMembers)
      }

      try {
        const rawT = localStorage.getItem("apex_transactions")
        setTransactions(rawT ? JSON.parse(rawT) : mockTransactions)
      } catch (e) {
        setTransactions(mockTransactions)
      }
    }

    handler()
    window.addEventListener("apex_members_updated", handler)
    window.addEventListener("apex_transactions_updated", handler)
    window.addEventListener("storage", handler)
    return () => {
      window.removeEventListener("apex_members_updated", handler)
      window.removeEventListener("apex_transactions_updated", handler)
      window.removeEventListener("storage", handler)
    }
  }, [])

  const totalShares = members.reduce((sum, m) => sum + (m.sharesBalance || 0), 0)
  const averageShares = totalShares / members.filter((m) => m.sharesBalance > 0).length
  const shareholdingMembers = members.filter((m) => m.sharesBalance > 0).length

  const sharePurchases = transactions.filter((t) => t.type === "share_purchase")
  const recentPurchases = sharePurchases.reduce((sum, t) => sum + t.amount, 0)

  // Chart data - member shares comparison
  const chartData = mockMembers
    .filter((m) => m.sharesBalance > 0)
    .map((m) => ({
      name: `${m.firstName} ${m.lastName.charAt(0)}.`,
      shares: m.sharesBalance,
    }))

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Total Shares
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              ${totalShares.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">Total value</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-5 w-5 text-secondary" />
              Shareholders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{shareholdingMembers}</p>
            <p className="mt-2 text-sm text-muted-foreground">Active shareholders</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-accent" />
              Average Holdings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              ${averageShares.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">Per shareholder</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-secondary" />
              Recent Purchases
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              ${recentPurchases.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">This period</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Share Holdings by Member</CardTitle>
          <CardDescription>Comparative view of member shareholdings</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickFormatter={(value) => `$${value / 1000}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                formatter={(value: number) => [
                  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
                  "Shares",
                ]}
              />
              <Legend />
              <Bar dataKey="shares" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Member Share Balances</CardTitle>
          <CardDescription>Individual share ownership details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Member</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Member #</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Share Balance</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">% of Total</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Join Date</th>
                </tr>
              </thead>
              <tbody>
                {mockMembers
                  .filter((m) => m.sharesBalance > 0)
                  .sort((a, b) => b.sharesBalance - a.sharesBalance)
                  .map((member) => {
                    const percentage = (member.sharesBalance / totalShares) * 100
                    return (
                      <tr key={member.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="px-4 py-4 text-sm font-medium text-foreground">
                          {member.firstName} {member.lastName}
                        </td>
                        <td className="px-4 py-4 text-sm text-muted-foreground">{member.memberNumber}</td>
                        <td className="px-4 py-4">
                          <span className="text-sm font-semibold text-foreground">
                            ${member.sharesBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden max-w-24">
                              <div className="h-full bg-primary rounded-full" style={{ width: `${percentage}%` }} />
                            </div>
                            <span className="text-sm text-muted-foreground">{percentage.toFixed(1)}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-muted-foreground">
                          {new Date(member.joinDate).toLocaleDateString()}
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Share Transactions</CardTitle>
          <CardDescription>Latest share purchases and activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sharePurchases.length > 0 ? (
                sharePurchases.map((transaction) => {
                const member = members.find((m) => m.id === transaction.memberId)
                return (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between border-b border-border pb-3 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <Building2 className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {member ? `${member.firstName} ${member.lastName}` : "Unknown"}
                        </p>
                        <p className="text-sm text-muted-foreground">{transaction.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-secondary">
                        +{formatCurrency(transaction.amount)}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatDate(transaction.date)}</p>
                      <span
                        className={`inline-block mt-1 text-xs px-2 py-0.5 rounded ${
                          transaction.status === "completed"
                            ? "bg-secondary/10 text-secondary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {transaction.status}
                      </span>
                      <div className="mt-2 flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => {
                          const ok = window.confirm(`Delete transaction ${transaction.id}? This will reverse the share purchase.`)
                          if (!ok) return
                          try {
                            const raw = localStorage.getItem("apex_transactions")
                            const existing = raw ? JSON.parse(raw) : []
                            const next = existing.filter((t: any) => t.id !== transaction.id)
                            localStorage.setItem("apex_transactions", JSON.stringify(next))

                            // reverse member shares balance
                            try {
                              const rawM = localStorage.getItem("apex_members")
                              const ms = rawM ? JSON.parse(rawM) : []
                              const idx = ms.findIndex((m: any) => m.id === transaction.memberId)
                              if (idx !== -1) {
                                ms[idx].sharesBalance = Math.max(0, (ms[idx].sharesBalance || 0) - Number(transaction.amount || 0))
                                localStorage.setItem("apex_members", JSON.stringify(ms))
                                window.dispatchEvent(new CustomEvent("apex_members_updated"))
                              }
                            } catch (e) {}

                            window.dispatchEvent(new CustomEvent("apex_transactions_updated"))
                          } catch (e) {}
                        }}>
                          <Trash className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })
            ) : (
              <p className="text-center text-muted-foreground py-8">No share transactions found</p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Largest Shareholder</CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const largest = mockMembers
                .filter((m) => m.sharesBalance > 0)
                .sort((a, b) => b.sharesBalance - a.sharesBalance)[0]
              return largest ? (
                <div>
                  <p className="text-lg font-semibold text-foreground">
                    {largest.firstName} {largest.lastName}
                  </p>
                  <p className="text-2xl font-bold text-primary mt-2">
                    ${largest.sharesBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {((largest.sharesBalance / totalShares) * 100).toFixed(1)}% of total
                  </p>
                </div>
              ) : (
                <p className="text-muted-foreground">No data</p>
              )
            })()}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Share Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-secondary">+15.3%</p>
            <p className="text-sm text-muted-foreground mt-2">Compared to last period</p>
            <div className="mt-3 flex items-center gap-2 text-sm text-secondary">
              <TrendingUp className="h-4 w-4" />
              <span>Positive trend</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Participation Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {((shareholdingMembers / mockMembers.length) * 100).toFixed(0)}%
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              {shareholdingMembers} of {mockMembers.length} members
            </p>
            <p className="text-sm text-muted-foreground mt-1">Hold shares</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
