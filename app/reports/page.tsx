import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { DailyReportView } from "@/components/daily-report-view"

export default function ReportsPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title="Daily Report" subtitle="Automated daily financial summary" />
        <main className="p-8">
          <DailyReportView />
        </main>
      </div>
    </div>
  )
}
