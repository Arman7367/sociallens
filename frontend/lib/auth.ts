import { create } from "zustand";
import { User, AuthState } from "@/types";

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,

  setAuth: (user: User, token: string) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("sl_token", token);
      localStorage.setItem("sl_user", JSON.stringify(user));
    }
    set({ user, token });
  },

  clearAuth: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("sl_token");
      localStorage.removeItem("sl_user");
    }
    set({ user: null, token: null });
  },
}));

// Rehydrate from localStorage on first load
export function rehydrateAuth() {
  if (typeof window === "undefined") return;
  const token = localStorage.getItem("sl_token");
  const userStr = localStorage.getItem("sl_user");
  if (token && userStr) {
    try {
      const user = JSON.parse(userStr) as User;
      useAuthStore.getState().setAuth(user, token);
    } catch {}
  }
}
