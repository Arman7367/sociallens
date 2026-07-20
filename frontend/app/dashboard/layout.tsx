import Sidebar from "@/components/layout/Sidebar";
import AuthGuard from "@/components/layout/AuthGuard";
import ChatPanel from "@/components/ai/ChatPanel";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-dark-base">
        <Sidebar />
        <main className="flex-1 ml-64 min-h-screen">
          <div className="max-w-6xl mx-auto p-8">
            {children}
          </div>
        </main>
        <ChatPanel />
      </div>
    </AuthGuard>
  );
}
