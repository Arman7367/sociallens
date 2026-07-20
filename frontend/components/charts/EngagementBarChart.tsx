"use client";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { PLATFORM_COLORS, formatNumber } from "@/lib/utils";

interface Props {
  data: { platform: string; value: number; label: string }[];
  metricLabel?: string;
}

export default function EngagementBarChart({ data, metricLabel = "Value" }: Props) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-600 text-sm">
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barSize={40}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#9CA3AF" }} tickLine={false} axisLine={false} />
        <YAxis tickFormatter={formatNumber} tick={{ fontSize: 11, fill: "#6B7280" }} tickLine={false} axisLine={false} width={48} />
        <Tooltip
          formatter={(v: number) => [formatNumber(v), metricLabel]}
          contentStyle={{
            backgroundColor: "rgba(26, 26, 46, 0.95)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 12,
            fontSize: 12,
            color: "#E2E8F0",
          }}
          cursor={{ fill: "rgba(255,255,255,0.03)" }}
        />
        <Bar dataKey="value" radius={[8, 8, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={PLATFORM_COLORS[entry.platform] || "#8B5CF6"} fillOpacity={0.8} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
