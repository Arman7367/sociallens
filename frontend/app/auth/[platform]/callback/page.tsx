"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle, XCircle } from "lucide-react";
import api from "@/lib/api";

interface Props {
  params: { platform: string };
}

export default function OAuthCallbackPage({ params }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  const { platform } = params;

  useEffect(() => {
    const code = searchParams.get("code");
    if (!code) { setStatus("error"); setMessage("No auth code received"); return; }

    api.post(`/api/auth/${platform}/callback`, null, { params: { code } })
      .then((res) => {
        setStatus("success");
        setMessage(`${platform.charAt(0).toUpperCase() + platform.slice(1)} connected as ${res.data.username || res.data.channel}`);
        setTimeout(() => router.push("/dashboard"), 2000);
      })
      .catch((e) => {
        setStatus("error");
        setMessage(e.response?.data?.detail || "Connection failed");
      });
  }, [platform, searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="card p-10 text-center max-w-sm w-full">
        {status === "loading" && (
          <>
            <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Connecting {platform}...</p>
          </>
        )}
        {status === "success" && (
          <>
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <p className="font-semibold text-gray-900 mb-1">Connected!</p>
            <p className="text-sm text-gray-500">{message}</p>
            <p className="text-xs text-gray-400 mt-3">Redirecting to dashboard...</p>
          </>
        )}
        {status === "error" && (
          <>
            <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="font-semibold text-gray-900 mb-1">Connection failed</p>
            <p className="text-sm text-gray-500">{message}</p>
            <button onClick={() => router.push("/dashboard")} className="btn-primary mt-4 text-sm">
              Back to dashboard
            </button>
          </>
        )}
      </div>
    </div>
  );
}
