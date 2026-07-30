"use client";

import { fetchSupportStats, getAdminToken, type SupportThreadItem } from "@/lib/api";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type SupportContextValue = {
  openThreads: number;
  unreadThreads: number;
  recentThreads: SupportThreadItem[];
  loading: boolean;
  refresh: () => Promise<void>;
};

const SupportContext = createContext<SupportContextValue | null>(null);

const POLL_MS = 30_000;

export function SupportProvider({ children }: { children: ReactNode }) {
  const [openThreads, setOpenThreads] = useState(0);
  const [unreadThreads, setUnreadThreads] = useState(0);
  const [recentThreads, setRecentThreads] = useState<SupportThreadItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getAdminToken()) return;
    try {
      const stats = await fetchSupportStats();
      setOpenThreads(stats.openThreads);
      setUnreadThreads(stats.unreadThreads);
      setRecentThreads(stats.recentThreads ?? []);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  return (
    <SupportContext.Provider
      value={{ openThreads, unreadThreads, recentThreads, loading, refresh }}
    >
      {children}
    </SupportContext.Provider>
  );
}

export function useSupport() {
  const ctx = useContext(SupportContext);
  if (!ctx) {
    throw new Error("useSupport must be used within SupportProvider");
  }
  return ctx;
}
