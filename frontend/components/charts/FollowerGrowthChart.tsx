"use client";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { GrowthPoint } from "@/types";
import { PLATFORM_COLORS, formatNumber } from "@/lib/utils";

interface Props {
  datasets: { platform: string; data: GrowthPoint[] }[];
}

export default function FollowerGrowthChart({ datasets }: Props) {
  const dateMap: Record<string, Record<string, number>> = {};
  for (const { platform, data } of datasets) {
    for (const point of data) {
      if (!dateMap[point.date]) dateMap[point.date] = {};
      dateMap[point.date][platform] = point.value;
    }
  }
  const merged = Object.entries(dateMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, vals]) => ({ date: date.slice(5), ...vals }));

  if (!merged.length) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-600 text-sm">
        No growth data available yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={merged} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#6B7280" }} tickLine={false} axisLine={false} />
        <YAxis tickFormatter={formatNumber} tick={{ fontSize: 11, fill: "#6B7280" }} tickLine={false} axisLine={false} width={48} />
        <Tooltip
          formatter={(v: number, name: string) => [formatNumber(v), name.charAt(0).toUpperCase() + name.slice(1)]}
          contentStyle={{
            backgroundColor: "rgba(26, 26, 46, 0.95)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 12,
            fontSize: 12,
            color: "#E2E8F0",
            backdropFilter: "blur(20px)",
          }}
          labelStyle={{ color: "#94A3B8" }}
        />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "#94A3B8" }} />
        {datasets.map(({ platform }) => (
          <Line
            key={platform}
            type="monotone"
            dataKey={platform}
            stroke={PLATFORM_COLORS[platform] || "#8B5CF6"}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, fill: "#0A0A0F" }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
