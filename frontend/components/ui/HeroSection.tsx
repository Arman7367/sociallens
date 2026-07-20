"use client";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Zap, Instagram, Youtube } from "lucide-react";
import GlowButton from "@/components/ui/GlowButton";
import api from "@/lib/api";
import toast from "react-hot-toast";

export default function HeroSection() {
  async function connectPlatform(platform: string) {
    try {
      const res = await api.get(`/api/auth/${platform}/url`);
      window.location.href = res.data.url;
    } catch {
      toast.error("Failed to get OAuth URL");
    }
  }

  return (
    <div className="relative overflow-hidden rounded-3xl mb-8">
      {/* Animated gradient background */}
      <div className="hero-gradient-bg absolute inset-0" />

      {/* Grid overlay */}
      <div className="grid-bg absolute inset-0 opacity-30" />

      {/* Radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neon-purple/10 rounded-full blur-[120px]" />
      <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-neon-blue/10 rounded-full blur-[80px]" />

      {/* Floating elements */}
      <motion.div
        animate={{ y: [-10, 10, -10] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-16 right-20 hidden lg:block"
      >
        <div className="w-16 h-16 rounded-2xl bg-white/[0.05] backdrop-blur-sm border border-white/[0.08] flex items-center justify-center shadow-glow">
          <TrendingUp className="w-7 h-7 text-neon-purple" />
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [10, -15, 10] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-20 right-40 hidden lg:block"
      >
        <div className="w-12 h-12 rounded-xl bg-white/[0.05] backdrop-blur-sm border border-white/[0.08] flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-neon-blue" />
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [-8, 12, -8], rotate: [0, 5, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute top-32 left-[60%] hidden lg:block"
      >
        <div className="w-10 h-10 rounded-lg bg-white/[0.04] backdrop-blur-sm border border-white/[0.06] flex items-center justify-center">
          <Zap className="w-4 h-4 text-neon-cyan" />
        </div>
      </motion.div>

      {/* Content */}
      <div className="relative z-10 px-8 py-16 lg:py-20 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 items-center">
          {/* Text side */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-neon-purple/10 border border-neon-purple/20 mb-6">
                <Zap className="w-3.5 h-3.5 text-neon-purple" />
                <span className="text-xs font-medium text-neon-purple">AI-Powered Analytics</span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-3xl lg:text-4xl xl:text-5xl font-bold text-white leading-tight mb-4"
            >
              Control Your Social Growth with{" "}
              <span className="text-gradient">AI Precision</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-gray-400 text-base lg:text-lg max-w-lg mb-8 leading-relaxed"
            >
              Track, analyze, and optimize Instagram & YouTube performance in
              one intelligent dashboard
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-3"
            >
              <GlowButton
                variant="instagram"
                onClick={() => connectPlatform("instagram")}
              >
                <Instagram className="w-4 h-4" />
                Connect Instagram
              </GlowButton>
              <GlowButton
                variant="youtube"
                onClick={() => connectPlatform("youtube")}
              >
                <Youtube className="w-4 h-4" />
                Connect YouTube
              </GlowButton>
            </motion.div>
          </div>

          {/* Glassmorphic preview card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="lg:col-span-2 hidden lg:block"
          >
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-neon-purple/20 to-neon-blue/20 rounded-2xl blur-xl" />
              <div className="relative bg-white/[0.04] backdrop-blur-xl rounded-2xl border border-white/[0.08] p-6">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-sm font-medium text-gray-300">Live Analytics Preview</span>
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                </div>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  {[
                    { label: "Followers", value: "24.5K", color: "text-neon-purple" },
                    { label: "Reach", value: "128K", color: "text-neon-blue" },
                    { label: "Engagement", value: "4.2%", color: "text-neon-cyan" },
                    { label: "Growth", value: "+12%", color: "text-green-400" },
                  ].map((item) => (
                    <div key={item.label} className="bg-white/[0.03] rounded-xl p-3 border border-white/[0.04]">
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider">{item.label}</p>
                      <p className={`text-lg font-bold ${item.color}`}>{item.value}</p>
                    </div>
                  ))}
                </div>

                {/* Mini chart placeholder */}
                <div className="h-16 bg-white/[0.02] rounded-xl border border-white/[0.04] flex items-end px-2 pb-2 gap-1">
                  {[35, 50, 40, 65, 55, 75, 60, 80, 70, 90, 85, 95].map((h, i) => (
                    <motion.div
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ duration: 0.5, delay: 0.5 + i * 0.05 }}
                      className="flex-1 rounded-sm bg-gradient-to-t from-neon-purple/40 to-neon-blue/60"
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
