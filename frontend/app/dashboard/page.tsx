"use client";
import { motion } from "framer-motion";
import { Users, Eye, TrendingUp, BarChart2, RefreshCw, Download } from "lucide-react";
import { useOverview, refreshPlatform } from "@/hooks/useAnalytics";
import { useAuthStore } from "@/lib/auth";
import KPICard from "@/components/dashboard/KPICard";
import PlatformConnectCard from "@/components/dashboard/PlatformConnectCard";
import FollowerGrowthChart from "@/components/charts/FollowerGrowthChart";
import EngagementBarChart from "@/components/charts/EngagementBarChart";
import PlatformCompareChart from "@/components/charts/PlatformCompareChart";
import TopPostsTable from "@/components/dashboard/TopPostsTable";
import HeroSection from "@/components/ui/HeroSection";
import GlowButton from "@/components/ui/GlowButton";
import api from "@/lib/api";
import { formatNumber } from "@/lib/utils";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data, loading, error, refetch } = useOverview();

  const platforms = data?.platforms || [];
  const connected = data?.connected || [];

  const totalFollowers = platforms.reduce((s, p) => s + (p.kpis.followers || 0), 0);
  const totalReach     = platforms.reduce((s, p) => s + (p.kpis.reach_30d || 0), 0);
  const totalImpressions = platforms.reduce((s, p) => s + (p.kpis.impressions_30d || 0), 0);
  const avgEngagement  = platforms.length
    ? platforms.reduce((s, p) => s + (p.kpis.engagement_rate || 0), 0) / platforms.length
    : 0;

  const growthDatasets = platforms
    .filter((p) => p.follower_growth?.length)
    .map((p) => ({ platform: p.platform, data: p.follower_growth }));

  const reachBarData = platforms.map((p) => ({
    platform: p.platform,
    label: p.platform.charAt(0).toUpperCase() + p.platform.slice(1),
    value: p.kpis.reach_30d || 0,
  }));

  async function handleRefresh(platform: string) {
    await refreshPlatform(platform);
    refetch();
  }

  async function handleExport() {
    const res = await api.get("/api/reports/export/pdf", { responseType: "blob" });
    const url = URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement("a"); a.href = url;
    a.download = `sociallens-report.pdf`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <HeroSection />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-white">
            Good {new Date().getHours() < 12 ? "morning" : "afternoon"}, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">Here&apos;s your analytics overview across all platforms</p>
        </div>
        <div className="flex gap-2">
          <GlowButton variant="secondary" onClick={() => refetch()} icon={RefreshCw}>
            Refresh
          </GlowButton>
          {connected.length > 0 && (
            <GlowButton onClick={handleExport} icon={Download}>
              Export PDF
            </GlowButton>
          )}
        </div>
      </motion.div>

      {/* Platform connections */}
      {connected.length < 2 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Connect your platforms</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(["instagram", "youtube"] as const).map((p) => (
              <PlatformConnectCard
                key={p} platform={p}
                isConnected={connected.includes(p)}
                onDisconnect={refetch}
              />
            ))}
          </div>
        </motion.div>
      )}

      {/* KPI cards */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-5 h-28 shimmer" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard label="Total followers" value={totalFollowers} icon={Users} delay={0.1} />
          <KPICard label="Reach (30 days)" value={totalReach} icon={Eye} iconColor="text-neon-pink" glowColor="shadow-glow-pink" delay={0.2} />
          <KPICard label="Impressions (30d)" value={totalImpressions} icon={TrendingUp} iconColor="text-neon-cyan" glowColor="shadow-glow-blue" delay={0.3} />
          <KPICard label="Avg. engagement" value={`${avgEngagement.toFixed(2)}%`} icon={BarChart2} iconColor="text-green-400" delay={0.4} />
        </div>
      )}

      {/* Charts row */}
      {platforms.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <div className="card p-6 lg:col-span-2">
            <h2 className="text-sm font-semibold text-gray-400 mb-4">Follower growth</h2>
            <FollowerGrowthChart datasets={growthDatasets} />
          </div>
          <div className="card p-6">
            <h2 className="text-sm font-semibold text-gray-400 mb-4">Reach comparison</h2>
            <EngagementBarChart data={reachBarData} metricLabel="Reach" />
          </div>
        </motion.div>
      )}

      {/* Radar comparison */}
      {platforms.length >= 2 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-6"
        >
          <h2 className="text-sm font-semibold text-gray-400 mb-4">Cross-platform performance radar</h2>
          <PlatformCompareChart platforms={platforms.map((p) => ({ platform: p.platform, kpis: p.kpis as any }))} />
        </motion.div>
      )}

      {/* Per-platform top posts */}
      {platforms.map((p, i) => (
        <motion.div
          key={p.platform}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 + i * 0.1 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-400 capitalize">
              Top {p.platform} posts
            </h2>
            <button onClick={() => handleRefresh(p.platform)} className="text-xs text-gray-600 hover:text-neon-purple flex items-center gap-1 transition-colors">
              <RefreshCw className="w-3 h-3" /> Refresh
            </button>
          </div>
          <TopPostsTable posts={p.top_posts || []} platform={p.platform} />
        </motion.div>
      ))}

      {/* Empty state */}
      {!loading && platforms.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-12 text-center"
        >
          <BarChart2 className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <h3 className="text-gray-400 font-medium">No data yet</h3>
          <p className="text-sm text-gray-600 mt-1">Connect a platform above to start seeing your analytics</p>
        </motion.div>
      )}
    </div>
  );
}
