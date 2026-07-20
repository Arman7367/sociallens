// ── Auth ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  connected_platforms: string[];
}

export interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
}

// ── Analytics ────────────────────────────────────────────────────────────────

export interface KPIs {
  followers: number;
  reach_30d: number;
  impressions_30d: number;
  engagement_rate: number;
  total_posts: number;
  watch_time_minutes?: number;
  total_views?: number;
}

export interface GrowthPoint {
  date: string;
  value: number;
}

export interface Post {
  id: string;
  caption: string;
  media_type: string;
  timestamp: string;
  like_count: number;
  comments_count: number;
  reach: number;
  impressions: number;
  saved: number;
  permalink: string;
}

export interface PlatformData {
  platform: string;
  fetched_at: string;
  kpis: KPIs;
  follower_growth: GrowthPoint[];
  top_posts: Post[];
  audience: Record<string, any>;
}

export interface OverviewData {
  platforms: PlatformData[];
  comparison: Record<string, Partial<KPIs>>;
  connected: string[];
}

// ── AI Chat ───────────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: "user" | "model";
  content: string;
}

export interface ChatResponse {
  reply: string;
  suggested_questions: string[];
}
