"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Zap, TrendingUp, BarChart3, Users, Eye, ArrowRight,
  Instagram, Youtube, Sparkles, Shield, Globe, ChevronRight,
} from "lucide-react";
import api from "@/lib/api";
import { useAuthStore, rehydrateAuth } from "@/lib/auth";
import toast from "react-hot-toast";

export default function LandingPage() {
  const router = useRouter();
  const { token } = useAuthStore();
  const [mode, setMode] = useState<"hero" | "login" | "register">("hero");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);

  useEffect(() => {
    rehydrateAuth();
    if (useAuthStore.getState().token) {
      setLoggedIn(true);
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const body = mode === "login" ? { email: form.email, password: form.password } : form;
    try {
      const res = await api.post(endpoint, body);
      setAuth(res.data.user, res.data.access_token);
      toast.success(mode === "login" ? "Welcome back!" : "Account created!");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-dark-base relative overflow-hidden">
      {/* ── Ambient Background Effects ─────────────── */}
      <div className="absolute inset-0">
        <div className="hero-gradient-bg absolute inset-0" />
        <div className="grid-bg absolute inset-0 opacity-20" />
        {/* Glow orbs */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.08, 0.15, 0.08] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-neon-purple rounded-full blur-[180px]"
        />
        <motion.div
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.06, 0.12, 0.06] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-neon-blue rounded-full blur-[150px]"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.04, 0.1, 0.04] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 4 }}
          className="absolute top-1/2 right-1/3 w-[400px] h-[400px] bg-neon-cyan rounded-full blur-[120px]"
        />
      </div>

      {/* ── Floating Elements ──────────────────────── */}
      <motion.div
        animate={{ y: [-15, 15, -15], rotate: [0, 3, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[15%] left-[10%] hidden lg:block z-10"
      >
        <div className="w-14 h-14 rounded-2xl bg-white/[0.04] backdrop-blur-sm border border-white/[0.08] flex items-center justify-center shadow-glow">
          <Instagram className="w-6 h-6 text-pink-400" />
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [10, -20, 10], rotate: [0, -3, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute top-[20%] right-[12%] hidden lg:block z-10"
      >
        <div className="w-14 h-14 rounded-2xl bg-white/[0.04] backdrop-blur-sm border border-white/[0.08] flex items-center justify-center shadow-glow-pink">
          <Youtube className="w-6 h-6 text-red-400" />
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [-10, 20, -10] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute bottom-[25%] left-[8%] hidden lg:block z-10"
      >
        <div className="w-12 h-12 rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/[0.06] flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-neon-purple" />
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [12, -18, 12], x: [-5, 5, -5] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 3 }}
        className="absolute bottom-[30%] right-[8%] hidden lg:block z-10"
      >
        <div className="w-10 h-10 rounded-lg bg-white/[0.03] backdrop-blur-sm border border-white/[0.06] flex items-center justify-center">
          <BarChart3 className="w-4 h-4 text-neon-cyan" />
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [-8, 12, -8], rotate: [0, 5, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
        className="absolute top-[45%] left-[20%] hidden xl:block z-10"
      >
        <div className="w-8 h-8 rounded-lg bg-white/[0.02] border border-white/[0.04] flex items-center justify-center">
          <Sparkles className="w-3.5 h-3.5 text-neon-purple/60" />
        </div>
      </motion.div>

      {/* ── Nav Bar ────────────────────────────────── */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-20 flex items-center justify-between px-8 lg:px-16 py-5"
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-neon-purple to-neon-blue rounded-xl blur-sm opacity-50" />
            <div className="relative w-9 h-9 bg-gradient-to-r from-neon-purple to-neon-blue rounded-xl flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
          </div>
          <span className="font-bold text-white text-xl tracking-tight">SocialLens</span>
        </div>
        <div className="flex items-center gap-3">
          {loggedIn ? (
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push("/dashboard")}
              className="group flex items-center gap-2 text-sm font-medium text-white bg-gradient-to-r from-neon-purple to-neon-blue px-5 py-2.5 rounded-xl hover:shadow-glow transition-shadow"
            >
              Go to Dashboard
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </motion.button>
          ) : (
            <>
              <button
                onClick={() => setMode("login")}
                className="text-sm text-gray-400 hover:text-white transition-colors px-4 py-2"
              >
                Sign in
              </button>
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setMode("register")}
                className="text-sm font-medium text-white bg-gradient-to-r from-neon-purple to-neon-blue px-5 py-2.5 rounded-xl hover:shadow-glow transition-shadow"
              >
                Get Started
              </motion.button>
            </>
          )}
        </div>
      </motion.nav>

      {/* ── Main Content ───────────────────────────── */}
      <div className="relative z-20 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-6">
        <AnimatePresence mode="wait">
          {mode === "hero" ? (
            <motion.div
              key="hero"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="text-center max-w-4xl mx-auto"
            >
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neon-purple/10 border border-neon-purple/20 mb-8"
              >
                <Sparkles className="w-4 h-4 text-neon-purple" />
                <span className="text-sm font-medium text-neon-purple">AI-Powered Social Analytics</span>
              </motion.div>

              {/* Heading */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white leading-[1.1] mb-6"
              >
                Control Your Social
                <br />
                Growth with{" "}
                <span className="text-gradient">AI Precision</span>
              </motion.h1>

              {/* Sub heading */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-lg lg:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
              >
                Track, analyze, and optimize Instagram & YouTube performance
                in one intelligent dashboard
              </motion.p>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
              >
                <motion.button
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setMode("register")}
                  className="group flex items-center gap-2 bg-gradient-to-r from-neon-purple to-neon-blue text-white font-semibold px-8 py-4 rounded-2xl text-base hover:shadow-glow-lg transition-all"
                >
                  Get Started Free
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </motion.button>
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setMode("login")}
                  className="flex items-center gap-2 bg-white/[0.05] text-gray-300 font-medium px-8 py-4 rounded-2xl text-base border border-white/[0.08] hover:bg-white/[0.08] hover:border-white/[0.12] transition-all"
                >
                  Sign In
                </motion.button>
              </motion.div>

              {/* Feature pills */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-wrap justify-center gap-3 mb-16"
              >
                {[
                  { icon: Shield, text: "Secure OAuth" },
                  { icon: Sparkles, text: "AI Insights" },
                  { icon: Globe, text: "Multi-Platform" },
                  { icon: BarChart3, text: "Real-time Data" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.06] text-sm text-gray-400">
                    <Icon className="w-3.5 h-3.5 text-neon-purple/70" />
                    {text}
                  </div>
                ))}
              </motion.div>

              {/* Preview Card */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.8 }}
                className="max-w-3xl mx-auto"
              >
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-neon-purple/20 via-neon-blue/20 to-neon-cyan/20 rounded-3xl blur-xl" />
                  <div className="relative bg-white/[0.03] backdrop-blur-xl rounded-3xl border border-white/[0.08] p-6 lg:p-8">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-neon-purple to-neon-blue rounded-lg flex items-center justify-center">
                          <Zap className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm font-medium text-gray-300">Dashboard Preview</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        <span className="text-xs text-gray-500">Live</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                      {[
                        { label: "Followers", value: "24.5K", icon: Users, color: "text-neon-purple" },
                        { label: "Reach (30d)", value: "128K", icon: Eye, color: "text-neon-blue" },
                        { label: "Engagement", value: "4.2%", icon: TrendingUp, color: "text-neon-cyan" },
                        { label: "Growth", value: "+12%", icon: BarChart3, color: "text-green-400" },
                      ].map((item) => (
                        <div key={item.label} className="bg-white/[0.03] rounded-xl p-3.5 border border-white/[0.04]">
                          <item.icon className={`w-4 h-4 ${item.color} mb-2`} />
                          <p className="text-xl font-bold text-white">{item.value}</p>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-0.5">{item.label}</p>
                        </div>
                      ))}
                    </div>

                    {/* Mini chart */}
                    <div className="h-20 bg-white/[0.02] rounded-xl border border-white/[0.04] flex items-end px-3 pb-3 gap-[3px]">
                      {[25, 40, 35, 55, 45, 65, 50, 70, 60, 80, 72, 85, 78, 90, 82, 95, 88, 92].map((h, i) => (
                        <motion.div
                          key={i}
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ duration: 0.5, delay: 0.8 + i * 0.03 }}
                          className="flex-1 rounded-sm bg-gradient-to-t from-neon-purple/30 to-neon-blue/50"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ) : (
            /* ── Auth Form ─────────────────────────── */
            <motion.div
              key="auth"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-md"
            >
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-neon-purple/15 to-neon-blue/15 rounded-3xl blur-xl" />
                <div className="relative card p-8">
                  {/* Logo */}
                  <div className="text-center mb-8">
                    <div className="relative inline-flex mb-4">
                      <div className="absolute -inset-2 bg-gradient-to-r from-neon-purple to-neon-blue rounded-2xl blur-lg opacity-40" />
                      <div className="relative w-12 h-12 bg-gradient-to-r from-neon-purple to-neon-blue rounded-2xl flex items-center justify-center">
                        <Zap className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <h2 className="text-2xl font-bold text-white">
                      {mode === "login" ? "Welcome back" : "Create your account"}
                    </h2>
                    <p className="text-gray-500 text-sm mt-1">
                      {mode === "login"
                        ? "Sign in to your analytics dashboard"
                        : "Start analysing all your platforms in one place"}
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === "register" && (
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1.5">Full name</label>
                        <input
                          required
                          className="input"
                          placeholder="Your name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1.5">Email</label>
                      <input
                        type="email"
                        required
                        className="input"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1.5">Password</label>
                      <input
                        type="password"
                        required
                        minLength={mode === "register" ? 8 : undefined}
                        className="input"
                        placeholder={mode === "register" ? "Min. 8 characters" : "••••••••"}
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                      />
                    </div>
                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-neon-purple to-neon-blue text-white font-medium py-3 rounded-xl hover:shadow-glow transition-all disabled:opacity-40"
                    >
                      {loading ? (
                        <div className="flex gap-1">
                          {[0, 1, 2].map(i => (
                            <div key={i} className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />
                          ))}
                        </div>
                      ) : (
                        <>
                          {mode === "login" ? "Sign in" : "Create account"}
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </motion.button>
                  </form>

                  <div className="mt-6 text-center">
                    <p className="text-sm text-gray-500">
                      {mode === "login" ? "Don't have an account? " : "Already have an account? "}
                      <button
                        onClick={() => { setMode(mode === "login" ? "register" : "login"); setForm({ name: "", email: "", password: "" }); }}
                        className="text-neon-purple font-medium hover:underline"
                      >
                        {mode === "login" ? "Create one" : "Sign in"}
                      </button>
                    </p>
                  </div>

                  {/* Back to hero */}
                  <button
                    onClick={() => setMode("hero")}
                    className="mt-4 w-full text-center text-xs text-gray-600 hover:text-gray-400 transition-colors flex items-center justify-center gap-1"
                  >
                    <ChevronRight className="w-3 h-3 rotate-180" />
                    Back to home
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Bottom Gradient Fade ───────────────────── */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-dark-base to-transparent z-10" />
    </div>
  );
}
