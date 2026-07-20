"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { usePlatformAnalytics } from "@/hooks/useAnalytics";
import KPICard from "@/components/dashboard/KPICard";
import FollowerGrowthChart from "@/components/charts/FollowerGrowthChart";
import TopPostsTable from "@/components/dashboard/TopPostsTable";
import { Users, Eye, TrendingUp, BarChart2, Clock } from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";

type Platform = "instagram" | "youtube";

export default function AnalyticsPage() {
  const [active, setActive] = useState<Platform>("instagram");
  const { data, loading } = usePlatformAnalytics(active);

  const tabs: Platform[] = ["instagram", "youtube"];

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">Deep-dive into each platform&apos;s performance</p>
      </motion.div>

      {/* Platform tabs */}
      <div className="flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActive(tab)}
            className={cn(
              "relative px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 capitalize",
              active === tab
                ? "bg-gradient-to-r from-neon-purple to-neon-blue text-white shadow-glow"
                : "bg-white/[0.04] border border-white/[0.06] text-gray-500 hover:text-gray-300 hover:bg-white/[0.08]"
            )}
          >
            {tab === "instagram" ? "📸" : "▶️"} {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="card p-5 h-28 shimmer" />)}
        </div>
      ) : data ? (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard label="Followers" value={data.kpis.followers} icon={Users} delay={0.1} />
            <KPICard label="Reach (30d)" value={data.kpis.reach_30d} icon={Eye} iconColor="text-neon-pink" delay={0.15} />
            <KPICard label="Impressions (30d)" value={data.kpis.impressions_30d} icon={TrendingUp} iconColor="text-neon-cyan" delay={0.2} />
            <KPICard label="Engagement rate" value={`${data.kpis.engagement_rate?.toFixed(2)}%`} icon={BarChart2} iconColor="text-green-400" delay={0.25} />
            {active === "youtube" && data.kpis.watch_time_minutes && (
              <KPICard label="Watch time (mins)" value={data.kpis.watch_time_minutes} icon={Clock} iconColor="text-red-400" delay={0.3} />
            )}
          </div>

          {/* Growth chart */}
          {data.follower_growth?.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6">
              <h2 className="text-sm font-semibold text-gray-400 mb-4">
                {active === "youtube" ? "Subscriber" : "Follower"} growth (30 days)
              </h2>
              <FollowerGrowthChart datasets={[{ platform: active, data: data.follower_growth }]} />
            </motion.div>
          )}

          {/* Audience demographics */}
          {Object.keys(data.audience || {}).length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card p-6">
              <h2 className="text-sm font-semibold text-gray-400 mb-4">Audience demographics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.audience.audience_gender_age && (
                  <div>
                    <p className="text-xs text-gray-500 mb-3 font-medium">Gender & Age</p>
                    <div className="space-y-2">
                      {Object.entries(data.audience.audience_gender_age as Record<string, number>)
                        .sort(([, a], [, b]) => (b as number) - (a as number))
                        .slice(0, 8)
                        .map(([key, val]) => (
                          <div key={key} className="flex items-center gap-2">
                            <span className="text-xs text-gray-500 w-16">{key}</span>
                            <div className="flex-1 bg-white/[0.04] rounded-full h-1.5">
                              <div className="bg-gradient-to-r from-neon-purple to-neon-blue h-1.5 rounded-full transition-all" style={{ width: `${Math.min(100, (val as number))}%` }} />
                            </div>
                            <span className="text-xs text-gray-500 w-8 text-right">{val}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
                {data.audience.audience_country && (
                  <div>
                    <p className="text-xs text-gray-500 mb-3 font-medium">Top countries</p>
                    <div className="space-y-2">
                      {Object.entries(data.audience.audience_country as Record<string, number>)
                        .sort(([, a], [, b]) => (b as number) - (a as number))
                        .slice(0, 8)
                        .map(([country, count]) => (
                          <div key={country} className="flex items-center justify-between">
                            <span className="text-xs text-gray-400">{country}</span>
                            <span className="text-xs text-gray-600">{formatNumber(count as number)}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Top posts */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card p-6">
            <h2 className="text-sm font-semibold text-gray-400 mb-4">Top posts</h2>
            <TopPostsTable posts={data.top_posts || []} platform={active} />
          </motion.div>
        </>
      ) : (
        <div className="card p-12 text-center">
          <p className="text-gray-500 text-sm">Connect your {active} account to see analytics</p>
        </div>
      )}
    </div>
  );
}
