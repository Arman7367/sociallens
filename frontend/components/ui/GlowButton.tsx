"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface GlowButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger" | "instagram" | "youtube";
  icon?: LucideIcon;
  className?: string;
  type?: "button" | "submit";
  fullWidth?: boolean;
}

const variantStyles = {
  primary:
    "bg-gradient-to-r from-neon-purple to-neon-blue hover:shadow-glow text-white",
  secondary:
    "bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] hover:border-white/[0.15] text-gray-300",
  danger:
    "bg-gradient-to-r from-neon-red to-neon-pink hover:shadow-glow-pink text-white",
  instagram:
    "bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] hover:shadow-glow-pink text-white",
  youtube:
    "bg-gradient-to-r from-[#FF0000] to-[#CC0000] hover:shadow-glow-red text-white",
};

export default function GlowButton({
  children,
  onClick,
  disabled,
  variant = "primary",
  icon: Icon,
  className,
  type = "button",
  fullWidth,
}: GlowButtonProps) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "relative px-5 py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all duration-300 overflow-hidden disabled:opacity-40 disabled:pointer-events-none",
        variantStyles[variant],
        fullWidth && "w-full",
        className,
      )}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </motion.button>
  );
}
