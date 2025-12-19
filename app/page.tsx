"use client"

import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { StatCard } from "@/components/stat-card"
import { Users, Wallet, TrendingUp, Building2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import usePersistedList from "@/hooks/use-persisted-list"
import { mockMembers, mockLoans } from "@/lib/mock-data"
import { formatCurrency } from "@/lib/utils"

export default function HomePage() {
  // use persisted lists so counts update live
  const { list: members } = usePersistedList("apex_members", mockMembers, "apex_members_updated")
  const { list: loans } = usePersistedList("apex_loans", mockLoans, "apex_loans_updated")

  const totalMembers = members.length
  const activeMembers = members.filter((m) => m.status === "active").length
  const totalSavings = members.reduce((sum, m) => sum + Number(m.savingsBalance || 0), 0)
  const totalLoans = loans.reduce((sum, l) => sum + Number(l.remainingBalance || 0), 0)
  const totalShares = members.reduce((sum, m) => sum + Number(m.sharesBalance || 0), 0)

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title="Welcome to Apex Financial" subtitle="Cooperative Credit Union Management System" />
        <main className="p-8">
          <div className="mb-8">
            <Card className="border-l-4 border-l-primary bg-card">
              <CardHeader>
                <CardTitle className="text-2xl">Our Mission</CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Apex Financial Cooperative Credit Union is dedicated to providing exceptional financial services and
                  building lasting relationships with our members. We are committed to financial inclusion,
                  transparency, and the prosperity of our community.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">Overview</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Members"
                value={totalMembers.toString()}
                icon={Users}
                trend={{ value: "+12% this month", positive: true }}
              />
              <StatCard
                title="Total Savings"
                value={formatCurrency(totalSavings)}
                icon={Wallet}
                trend={{ value: "+8.2% this month", positive: true }}
              />
              <StatCard
                title="Active Loans"
                value={formatCurrency(totalLoans)}
                icon={TrendingUp}
              />
              <StatCard
                title="Total Shares"
                value={formatCurrency(totalShares)}
                icon={Building2}
                trend={{ value: "+5.7% this month", positive: true }}
              />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Frequently used operations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <a
                  href="/members"
                  className="block rounded-lg border border-border p-3 text-sm font-medium hover:bg-accent transition-colors"
                >
                  View All Members
                </a>
                <a
                  href="/transactions"
                  className="block rounded-lg border border-border p-3 text-sm font-medium hover:bg-accent transition-colors"
                >
                  Record Transaction
                </a>
                <a
                  href="/dashboard"
                  className="block rounded-lg border border-border p-3 text-sm font-medium hover:bg-accent transition-colors"
                >
                  View Dashboard
                </a>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest member activities</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground">New member registered</span>
                  <span className="text-muted-foreground">2 hours ago</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground">Loan payment processed</span>
                  <span className="text-muted-foreground">5 hours ago</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground">Share purchase completed</span>
                  <span className="text-muted-foreground">1 day ago</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
                <CardDescription>All systems operational</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">Member Portal</span>
                  <span className="flex h-2 w-2 rounded-full bg-secondary" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">Payment Gateway</span>
                  <span className="flex h-2 w-2 rounded-full bg-secondary" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">Database</span>
                  <span className="flex h-2 w-2 rounded-full bg-secondary" />
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
