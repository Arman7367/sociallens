"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import AnimatedCounter from "@/components/ui/AnimatedCounter";

interface KPICardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconColor?: string;
  glowColor?: string;
  sub?: string;
  trend?: number;
  delay?: number;
}

export default function KPICard({
  label, value, icon: Icon,
  iconColor = "text-neon-purple",
  glowColor = "shadow-glow",
  sub, trend, delay = 0,
}: KPICardProps) {
  const isNumber = typeof value === "number";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4 }}
      className="card p-5 group cursor-default"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn(
          "w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300",
          "bg-white/[0.04] group-hover:bg-white/[0.08]",
          `group-hover:${glowColor}`,
        )}>
          <Icon className={cn("w-5 h-5 transition-all duration-300", iconColor)} />
        </div>
        {trend !== undefined && (
          <div className={cn(
            "text-xs font-medium px-2.5 py-1 rounded-full border",
            trend >= 0
              ? "bg-green-500/10 text-green-400 border-green-500/20"
              : "bg-red-500/10 text-red-400 border-red-500/20"
          )}>
            {trend >= 0 ? "+" : ""}{trend}%
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-white mb-1">
        {isNumber ? <AnimatedCounter value={value} /> : value}
      </p>
      <p className="text-sm text-gray-500">{label}</p>
      {sub && <p className="text-xs text-gray-600 mt-1">{sub}</p>}
    </motion.div>
  );
}
