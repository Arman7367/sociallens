"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/lib/auth";
import { useOverview } from "@/hooks/useAnalytics";
import PlatformConnectCard from "@/components/dashboard/PlatformConnectCard";
import Sidebar from "@/components/layout/Sidebar";
import AuthGuard from "@/components/layout/AuthGuard";
import ChatPanel from "@/components/ai/ChatPanel";
import GlowButton from "@/components/ui/GlowButton";
import toast from "react-hot-toast";
import api from "@/lib/api";

export default function SettingsPage() {
  const { user } = useAuthStore();
  const { data, refetch } = useOverview();
  const connected = data?.connected || [];
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(user?.name || "");

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/api/auth/me", { name });
      toast.success("Profile updated");
    } catch {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-dark-base">
        <Sidebar />
        <main className="flex-1 ml-64 p-8">
          <div className="max-w-2xl mx-auto space-y-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h1 className="text-2xl font-bold text-white">Settings</h1>
              <p className="text-gray-500 text-sm mt-1">Manage your account and platform connections</p>
            </motion.div>

            {/* Profile */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
              <h2 className="text-sm font-semibold text-gray-400 mb-4">Profile</h2>
              <form onSubmit={saveProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Full name</label>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Email</label>
                  <input className="input opacity-50 cursor-not-allowed" value={user?.email} disabled />
                </div>
                <GlowButton type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save changes"}
                </GlowButton>
              </form>
            </motion.div>

            {/* Connected platforms */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6">
              <h2 className="text-sm font-semibold text-gray-400 mb-4">Connected platforms</h2>
              <div className="space-y-3">
                {(["instagram", "youtube"] as const).map((p) => (
                  <PlatformConnectCard
                    key={p}
                    platform={p}
                    isConnected={connected.includes(p)}
                    onDisconnect={refetch}
                  />
                ))}
              </div>
            </motion.div>

            {/* Cache */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card p-6">
              <h2 className="text-sm font-semibold text-gray-400 mb-2">Data cache</h2>
              <p className="text-xs text-gray-600 mb-4">Analytics data is cached for 6 hours to respect API rate limits. Force a refresh below.</p>
              <div className="flex gap-2">
                {connected.map((p) => (
                  <GlowButton key={p} variant="secondary" className="text-xs capitalize" onClick={async () => {
                    await api.post(`/api/analytics/refresh/${p}`);
                    toast.success(`${p} cache cleared`);
                  }}>
                    Clear {p} cache
                  </GlowButton>
                ))}
              </div>
            </motion.div>
          </div>
        </main>
        <ChatPanel />
      </div>
    </AuthGuard>
  );
}
