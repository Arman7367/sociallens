"use client";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, Legend, Tooltip,
} from "recharts";
import { PLATFORM_COLORS } from "@/lib/utils";

interface Props {
  platforms: { platform: string; kpis: Record<string, number> }[];
}

const METRICS = [
  { key: "followers",       label: "Followers" },
  { key: "reach_30d",       label: "Reach" },
  { key: "impressions_30d", label: "Impressions" },
  { key: "engagement_rate", label: "Engagement" },
  { key: "total_posts",     label: "Posts" },
];

function normalize(val: number, max: number) {
  return max > 0 ? Math.round((val / max) * 100) : 0;
}

export default function PlatformCompareChart({ platforms }: Props) {
  if (!platforms.length) return null;

  const maxes: Record<string, number> = {};
  for (const { label } of METRICS) {
    maxes[label] = Math.max(...platforms.map(p => p.kpis[METRICS.find(m => m.label === label)!.key] || 0));
  }

  const data = METRICS.map(({ key, label }) => {
    const row: Record<string, any> = { metric: label };
    for (const p of platforms) {
      row[p.platform] = normalize(p.kpis[key] || 0, maxes[label]);
    }
    return row;
  });

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={data}>
        <PolarGrid stroke="rgba(255,255,255,0.06)" />
        <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: "#9CA3AF" }} />
        <Tooltip
          contentStyle={{
            backgroundColor: "rgba(26, 26, 46, 0.95)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 12,
            fontSize: 12,
            color: "#E2E8F0",
          }}
        />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "#94A3B8" }} />
        {platforms.map(({ platform }) => (
          <Radar
            key={platform}
            name={platform.charAt(0).toUpperCase() + platform.slice(1)}
            dataKey={platform}
            stroke={PLATFORM_COLORS[platform] || "#8B5CF6"}
            fill={PLATFORM_COLORS[platform] || "#8B5CF6"}
            fillOpacity={0.1}
            strokeWidth={2}
          />
        ))}
      </RadarChart>
    </ResponsiveContainer>
  );
}
