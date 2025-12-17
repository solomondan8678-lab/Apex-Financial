import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { DashboardOverview } from "@/components/dashboard-overview"

export default function DashboardPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title="Dashboard" subtitle="Comprehensive overview of credit union operations" />
        <main className="p-8">
          <DashboardOverview />
        </main>
      </div>
    </div>
  )
}
