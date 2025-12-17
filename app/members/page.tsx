import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { MembersTable } from "@/components/members-table"

export default function MembersPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title="Members" subtitle="View and manage all credit union members" />
        <main className="p-8">
          <MembersTable />
        </main>
      </div>
    </div>
  )
}
