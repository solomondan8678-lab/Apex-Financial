"use client"

import React from "react"
import type { Member } from "@/lib/mock-data"
import { mockTransactions, mockLoans } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Mail, Phone, Calendar, Wallet, TrendingUp, Building2, Edit, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import { formatDate, formatCurrency } from "@/lib/utils"

interface MemberProfileProps {
  member: Member
  onUpdated?: (m: Member) => void
  onDeleted?: (id: string) => void
}

import { EditMemberDialog } from "./edit-member-dialog"

export function MemberProfile({ member, onUpdated, onDeleted }: MemberProfileProps) {
  const [transactions, setTransactions] = React.useState(() => {
    // Initialize with mock data on both server and client first render.
    // Persisted transactions will be loaded on mount in useEffect.
    return mockTransactions
  })

  const [loans, setLoans] = React.useState(() => {
    // Initialize with mock data on first render; load persisted loans in useEffect.
    return mockLoans
  })

  React.useEffect(() => {
    const handler = () => {
      try {
        const raw = localStorage.getItem("apex_transactions")
        setTransactions(raw ? JSON.parse(raw) : mockTransactions)
      } catch (e) {
        setTransactions(mockTransactions)
      }

      try {
        const raw = localStorage.getItem("apex_loans")
        setLoans(raw ? JSON.parse(raw) : mockLoans)
      } catch (e) {
        setLoans(mockLoans)
      }
    }

    window.addEventListener("apex_transactions_updated", handler)
    window.addEventListener("apex_loans_updated", handler)
    window.addEventListener("storage", handler)
    return () => {
      window.removeEventListener("apex_transactions_updated", handler)
      window.removeEventListener("apex_loans_updated", handler)
      window.removeEventListener("storage", handler)
    }
  }, [])

  const memberTransactions = transactions.filter((t: any) => t.memberId === member.id)
  const memberLoans = loans.filter((l: any) => l.memberId === member.id)
  const router = useRouter()
  const [isEditOpen, setIsEditOpen] = React.useState(false)

  const handleUpdated = (m: Member) => {
    if (onUpdated) onUpdated(m)
  }

  const handleDeleted = (id: string) => {
    if (onDeleted) onDeleted(id)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push("/members") }>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-foreground">{member.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-foreground">{member.phone}</span>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-foreground">Joined {formatDate(member.joinDate)}</span>
            </div>
            <div className="pt-2">
              <Badge variant={member.status === "active" ? "default" : "secondary"}>{member.status}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary" />
              Savings Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(member.savingsBalance)}</p>
            <p className="mt-2 text-sm text-muted-foreground">Available for withdrawal</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="h-5 w-5 text-secondary" />
              Shares Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(member.sharesBalance)}</p>
            <p className="mt-2 text-sm text-muted-foreground">Total shares owned</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="transactions" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="loans">Loans</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>Recent financial activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {memberTransactions.length > 0 ? (
                  memberTransactions.map((transaction: any) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between border-b border-border pb-3 last:border-0"
                    >
                      <div>
                        <p className="font-medium text-foreground">{transaction.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(transaction.date)} • {transaction.type.replace("_", " ")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-semibold ${transaction.type === "withdrawal" ? "text-destructive" : "text-secondary"}`}
                        >
                          {transaction.type === "withdrawal" ? "-" : "+"}
                            {formatCurrency(transaction.amount)}
                        </p>
                        <Badge variant={transaction.status === "completed" ? "default" : "secondary"}>
                          {transaction.status}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">No transactions found</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="loans" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Loans</CardTitle>
              <CardDescription>Current loan obligations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {memberLoans.length > 0 ? (
                  memberLoans.map((loan: any) => (
                    <div key={loan.id} className="border border-border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="h-5 w-5 text-primary" />
                          <span className="font-semibold text-foreground">{loan.id}</span>
                        </div>
                        <Badge variant={loan.status === "active" ? "default" : "secondary"}>{loan.status}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Loan Amount</p>
                          <p className="font-semibold text-foreground">{formatCurrency(loan.amount)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Remaining</p>
                          <p className="font-semibold text-foreground">{formatCurrency(loan.remainingBalance)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Interest Rate</p>
                          <p className="font-semibold text-foreground">{loan.interestRate}%</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Monthly Payment</p>
                          <p className="font-semibold text-foreground">{formatCurrency(loan.monthlyPayment)}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">No active loans</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Member Details</CardTitle>
                  <CardDescription>Complete member information</CardDescription>
                </div>
                <Button variant="outline" onClick={() => setIsEditOpen(true)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">First Name</p>
                  <p className="text-base text-foreground">{member.firstName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Last Name</p>
                  <p className="text-base text-foreground">{member.lastName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Member Number</p>
                  <p className="text-base text-foreground">{member.memberNumber}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  <p className="text-base text-foreground capitalize">{member.status}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Email</p>
                  <p className="text-base text-foreground">{member.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Phone</p>
                  <p className="text-base text-foreground">{member.phone}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Join Date</p>
                  <p className="text-base text-foreground">{formatDate(member.joinDate)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <EditMemberDialog open={isEditOpen} onOpenChange={setIsEditOpen} member={member} onUpdated={handleUpdated} onDeleted={handleDeleted} />
    </div>
  )
}
