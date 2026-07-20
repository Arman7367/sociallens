"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Download, FileText, Calendar, CheckCircle } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import Sidebar from "@/components/layout/Sidebar";
import AuthGuard from "@/components/layout/AuthGuard";
import ChatPanel from "@/components/ai/ChatPanel";
import GlowButton from "@/components/ui/GlowButton";

export default function ReportsPage() {
  const [exporting, setExporting] = useState(false);

  async function exportPDF() {
    setExporting(true);
    try {
      const res = await api.get("/api/reports/export/pdf", { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `sociallens-report-${new Date().toISOString().slice(0, 10)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Report downloaded!");
    } catch {
      toast.error("Failed to generate report");
    } finally {
      setExporting(false);
    }
  }

  const FEATURES = [
    "KPI summary for all connected platforms",
    "Follower & subscriber counts",
    "30-day reach and impressions",
    "Engagement rate per platform",
    "Total posts and videos",
    "Generated with current date",
  ];

  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-dark-base">
        <Sidebar />
        <main className="flex-1 ml-64 p-8">
          <div className="max-w-4xl mx-auto space-y-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h1 className="text-2xl font-bold text-white">Reports</h1>
              <p className="text-gray-500 text-sm mt-1">Export your analytics as a professional PDF report</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* PDF export card */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
                <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center mb-4 border border-red-500/20">
                  <FileText className="w-6 h-6 text-red-400" />
                </div>
                <h2 className="font-semibold text-gray-200 mb-1">Analytics PDF Report</h2>
                <p className="text-sm text-gray-500 mb-4">
                  A formatted PDF with all your platform KPIs and performance metrics.
                </p>
                <ul className="space-y-2.5 mb-6">
                  {FEATURES.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-400">
                      <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <GlowButton
                  onClick={exportPDF}
                  disabled={exporting}
                  icon={Download}
                  fullWidth
                >
                  {exporting ? "Generating..." : "Download PDF"}
                </GlowButton>
              </motion.div>

              {/* Scheduled reports (coming soon) */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6 opacity-50">
                <div className="w-12 h-12 bg-neon-purple/10 rounded-2xl flex items-center justify-center mb-4 border border-neon-purple/20">
                  <Calendar className="w-6 h-6 text-neon-purple" />
                </div>
                <h2 className="font-semibold text-gray-200 mb-1">Scheduled Reports</h2>
                <p className="text-sm text-gray-500 mb-4">
                  Automatically email weekly or monthly reports to your inbox.
                </p>
                <div className="mt-auto">
                  <span className="inline-block bg-white/[0.05] text-gray-500 text-xs font-medium px-3 py-1.5 rounded-full border border-white/[0.06]">
                    Coming soon
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </main>
        <ChatPanel />
      </div>
    </AuthGuard>
  );
}
