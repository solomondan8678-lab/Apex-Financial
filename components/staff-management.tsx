"use client"

import { useState } from "react"
import { useSearch } from "@/hooks/search-context"
import { mockStaff } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { UserPlus, Search, Mail, Shield, Clock } from "lucide-react"
import { AddStaffDialog } from "./add-staff-dialog"

export function StaffManagement() {
  const { query } = useSearch()
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const q = (query || "").toLowerCase()
  const filteredStaff = mockStaff.filter((staff) =>
    staff.firstName.toLowerCase().includes(q) || staff.lastName.toLowerCase().includes(q) || staff.email.toLowerCase().includes(q),
  )

  const activeStaff = mockStaff.filter((s) => s.status === "active").length
  const adminCount = mockStaff.filter((s) => s.role === "admin").length

  return (
    <>
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Total Staff
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground">{mockStaff.length}</p>
              <p className="mt-2 text-sm text-muted-foreground">{activeStaff} active</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-5 w-5 text-secondary" />
                Administrators
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground">{adminCount}</p>
              <p className="mt-2 text-sm text-muted-foreground">Admin role</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-5 w-5 text-accent" />
                Staff Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-foreground">{mockStaff.length - adminCount}</p>
              <p className="mt-2 text-sm text-muted-foreground">Staff role</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>All Staff Members</CardTitle>
                <CardDescription>Manage staff accounts and permissions</CardDescription>
              </div>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <UserPlus className="mr-2 h-4 w-4" />
                Add Staff
              </Button>
            </div>
            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input type="search" placeholder="Search staff by name or email..." className="pl-10" value={query} readOnly />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredStaff.map((staff) => (
                <div key={staff.id} className="border border-border rounded-lg p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <span className="text-lg font-semibold">
                          {staff.firstName.charAt(0)}
                          {staff.lastName.charAt(0)}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-semibold text-foreground">
                            {staff.firstName} {staff.lastName}
                          </h3>
                          <Badge variant={staff.role === "admin" ? "default" : "secondary"}>
                            {staff.role === "admin" ? <Shield className="mr-1 h-3 w-3" /> : null}
                            {staff.role}
                          </Badge>
                          <Badge variant={staff.status === "active" ? "default" : "secondary"}>{staff.status}</Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Mail className="h-4 w-4" />
                          {staff.email}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          Joined {new Date(staff.joinDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        Edit
                      </Button>
                      <Button
                        variant={staff.status === "active" ? "outline" : "default"}
                        size="sm"
                        className={staff.status === "active" ? "text-destructive hover:text-destructive" : ""}
                      >
                        {staff.status === "active" ? "Deactivate" : "Activate"}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Role Distribution</CardTitle>
              <CardDescription>Staff members by role</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">Administrators</span>
                    <span className="text-sm text-muted-foreground">{adminCount}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${(adminCount / mockStaff.length) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">Staff</span>
                    <span className="text-sm text-muted-foreground">{mockStaff.length - adminCount}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-secondary rounded-full"
                      style={{ width: `${((mockStaff.length - adminCount) / mockStaff.length) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest staff actions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-foreground">Solomon Danso</p>
                    <p className="text-muted-foreground">Approved loan application</p>
                  </div>
                  <span className="text-muted-foreground">2h ago</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-foreground">David Chen</p>
                    <p className="text-muted-foreground">Processed member transaction</p>
                  </div>
                  <span className="text-muted-foreground">4h ago</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-foreground">Maria Garcia</p>
                    <p className="text-muted-foreground">Added new member</p>
                  </div>
                  <span className="text-muted-foreground">1d ago</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <AddStaffDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />
    </>
  )
}
