"use client";
import { useState, useEffect, useCallback } from "react";
import api from "@/lib/api";
import { OverviewData, PlatformData } from "@/types";
import toast from "react-hot-toast";

export function useOverview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/analytics/overview");
      setData(res.data);
    } catch (e: any) {
      setError(e.response?.data?.detail || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, error, refetch: fetch };
}

export function usePlatformAnalytics(platform: "instagram" | "youtube") {
  const [data, setData] = useState<PlatformData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/api/analytics/${platform}`)
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [platform]);

  return { data, loading };
}

export async function refreshPlatform(platform: string) {
  try {
    await api.post(`/api/analytics/refresh/${platform}`);
    toast.success(`${platform} data refreshed`);
    return true;
  } catch {
    toast.error("Refresh failed");
    return false;
  }
}
