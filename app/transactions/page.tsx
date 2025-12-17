import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { TransactionsView } from "@/components/transactions-view"

export default function TransactionsPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title="Transactions" subtitle="Manage member transactions and payments" />
        <main className="p-8">
          <TransactionsView />
        </main>
      </div>
    </div>
  )
}
