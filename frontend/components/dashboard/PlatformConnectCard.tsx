"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, Link2, Unlink, Instagram, Youtube } from "lucide-react";
import { cn, PLATFORM_COLORS } from "@/lib/utils";
import api from "@/lib/api";
import toast from "react-hot-toast";
import GlowButton from "@/components/ui/GlowButton";

interface PlatformConnectCardProps {
  platform: "instagram" | "youtube";
  isConnected: boolean;
  username?: string;
  onDisconnect: () => void;
}

const PLATFORM_INFO = {
  instagram: { label: "Instagram", description: "Followers, reach, post insights", icon: Instagram, gradient: "from-[#833AB4] via-[#E1306C] to-[#F77737]" },
  youtube:   { label: "YouTube",   description: "Subscribers, views, watch time",  icon: Youtube,   gradient: "from-[#FF0000] to-[#CC0000]" },
};

export default function PlatformConnectCard({ platform, isConnected, username, onDisconnect }: PlatformConnectCardProps) {
  const [loading, setLoading] = useState(false);
  const info = PLATFORM_INFO[platform];
  const PlatformIcon = info.icon;

  async function connect() {
    setLoading(true);
    try {
      const res = await api.get(`/api/auth/${platform}/url`);
      window.location.href = res.data.url;
    } catch {
      toast.error("Failed to get OAuth URL");
    } finally {
      setLoading(false);
    }
  }

  async function disconnect() {
    setLoading(true);
    try {
      await api.delete(`/api/auth/disconnect/${platform}`);
      toast.success(`${info.label} disconnected`);
      onDisconnect();
    } catch {
      toast.error("Failed to disconnect");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "card p-5 relative overflow-hidden group",
        isConnected && "border-green-500/20"
      )}
    >
      {/* Gradient accent line */}
      <div className={cn(
        "absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b transition-opacity duration-300",
        info.gradient,
        isConnected ? "opacity-100" : "opacity-30 group-hover:opacity-60"
      )} />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300",
            "bg-white/[0.04] group-hover:bg-white/[0.08]",
          )}>
            <PlatformIcon className={cn(
              "w-5 h-5 transition-colors",
              platform === "instagram" ? "text-pink-400" : "text-red-400"
            )} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-gray-200">{info.label}</p>
              {isConnected && <CheckCircle className="w-4 h-4 text-green-400" />}
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {isConnected ? `@${username || "connected"}` : info.description}
            </p>
          </div>
        </div>

        {isConnected ? (
          <button
            onClick={disconnect}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs text-red-400/70 hover:text-red-400 hover:bg-red-500/5 px-3 py-2 rounded-lg transition-all"
          >
            <Unlink className="w-3.5 h-3.5" />
            {loading ? "..." : "Disconnect"}
          </button>
        ) : (
          <GlowButton
            variant={platform}
            onClick={connect}
            disabled={loading}
            icon={Link2}
            className="text-xs px-4 py-2"
          >
            {loading ? "Redirecting..." : "Connect"}
          </GlowButton>
        )}
      </div>
    </motion.div>
  );
}
