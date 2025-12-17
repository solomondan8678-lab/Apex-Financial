import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { SharesOverview } from "@/components/shares-overview"

export default function SharesPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title="Shares" subtitle="Manage member share contributions and ownership" />
        <main className="p-8">
          <SharesOverview />
        </main>
      </div>
    </div>
  )
}
