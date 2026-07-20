"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { useAuthStore } from "@/lib/auth";
import { Zap } from "lucide-react";
import GlowButton from "@/components/ui/GlowButton";

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/api/auth/register", form);
      setAuth(res.data.user, res.data.access_token);
      toast.success("Account created!");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-base relative overflow-hidden p-4">
      {/* Ambient glow */}
      <div className="absolute top-1/3 left-1/3 w-[500px] h-[500px] bg-neon-purple/8 rounded-full blur-[150px]" />
      <div className="absolute bottom-1/4 right-1/3 w-[300px] h-[300px] bg-neon-cyan/6 rounded-full blur-[100px]" />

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
              <div className="absolute -inset-2 bg-gradient-to-r from-neon-purple to-neon-cyan rounded-2xl blur-lg opacity-40" />
              <div className="relative w-12 h-12 bg-gradient-to-r from-neon-purple to-neon-cyan rounded-2xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white">Create your account</h1>
            <p className="text-gray-500 text-sm mt-1">Start analysing all your platforms in one place</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Full name</label>
              <input
                required className="input" placeholder="Your name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Email</label>
              <input
                type="email" required className="input" placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Password</label>
              <input
                type="password" required minLength={8} className="input" placeholder="Min. 8 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <GlowButton type="submit" disabled={loading} fullWidth>
              {loading ? "Creating account..." : "Create account"}
            </GlowButton>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-neon-purple font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
