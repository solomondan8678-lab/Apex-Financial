import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { LoansOverview } from "@/components/loans-overview"

export default function LoansPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title="Loans" subtitle="Manage loan applications, approvals, and repayments" />
        <main className="p-8">
          <LoansOverview />
        </main>
      </div>
    </div>
  )
}
