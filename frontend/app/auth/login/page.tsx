"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { useAuthStore } from "@/lib/auth";
import { Zap, Sparkles } from "lucide-react";
import GlowButton from "@/components/ui/GlowButton";

const DEMO_EMAIL = "demo@sociallens.io";
const DEMO_PASSWORD = "demo1234";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", form);
      setAuth(res.data.user, res.data.access_token);
      toast.success("Welcome back!");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo() {
    setForm({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-base relative overflow-hidden p-4">
      {/* Ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-neon-purple/8 rounded-full blur-[150px]" />
      <div className="absolute bottom-1/3 right-1/4 w-[300px] h-[300px] bg-neon-blue/6 rounded-full blur-[100px]" />

      {/* Grid */}
      <div className="grid-bg absolute inset-0 opacity-20" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="card p-8">
          <div className="text-center mb-8">
            <div className="relative inline-flex mb-4">
              <div className="absolute -inset-2 bg-gradient-to-r from-neon-purple to-neon-blue rounded-2xl blur-lg opacity-40" />
              <div className="relative w-12 h-12 bg-gradient-to-r from-neon-purple to-neon-blue rounded-2xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white">Sign in to SocialLens</h1>
            <p className="text-gray-500 text-sm mt-1">Your unified analytics dashboard</p>
          </div>

          {/* Demo credentials banner */}
          <button
            type="button"
            onClick={fillDemo}
            className="w-full mb-5 flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neon-purple/30 bg-neon-purple/10 hover:bg-neon-purple/20 transition-colors text-sm text-left"
          >
            <Sparkles className="w-4 h-4 text-neon-purple shrink-0" />
            <span className="text-gray-300">
              <span className="text-white font-semibold">Demo mode</span> &mdash; click to auto-fill:&nbsp;
              <code className="text-neon-purple">{DEMO_EMAIL}</code>
            </span>
          </button>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Email</label>
              <input
                type="email" required className="input"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Password</label>
              <input
                type="password" required className="input"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <GlowButton type="submit" disabled={loading} fullWidth>
              {loading ? "Signing in..." : "Sign in"}
            </GlowButton>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Don&apos;t have an account?{" "}
            <Link href="/auth/register" className="text-neon-purple font-medium hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
