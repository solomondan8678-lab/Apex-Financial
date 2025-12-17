import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { StaffManagement } from "@/components/staff-management"

export default function StaffPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title="Staff" subtitle="Manage staff accounts, roles, and permissions" />
        <main className="p-8">
          <StaffManagement />
        </main>
      </div>
    </div>
  )
}
