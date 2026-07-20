"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore, rehydrateAuth } from "@/lib/auth";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { token } = useAuthStore();

  useEffect(() => {
    rehydrateAuth();
    const t = useAuthStore.getState().token;
    if (!t) router.replace("/auth/login");
  }, [router]);

  if (!token) return null;
  return <>{children}</>;
}
