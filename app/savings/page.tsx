import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { SavingsOverview } from "@/components/savings-overview"

export default function SavingsPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title="Savings" subtitle="Manage member savings accounts and deposits" />
        <main className="p-8">
          <SavingsOverview />
        </main>
      </div>
    </div>
  )
}
