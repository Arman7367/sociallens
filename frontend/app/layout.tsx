import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SocialLens — AI-Powered Social Media Analytics",
  description: "Unified analytics dashboard for Instagram and YouTube with AI insights",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-dark-base`}>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "rgba(26, 26, 46, 0.95)",
              color: "#F1F5F9",
              border: "1px solid rgba(255,255,255,0.06)",
              backdropFilter: "blur(20px)",
              borderRadius: "12px",
              fontSize: "14px",
            },
            success: {
              iconTheme: { primary: "#8B5CF6", secondary: "#F1F5F9" },
            },
            error: {
              iconTheme: { primary: "#F43F5E", secondary: "#F1F5F9" },
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
