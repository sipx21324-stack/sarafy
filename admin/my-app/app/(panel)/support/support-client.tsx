"use client";

import {
  fetchSupportMessages,
  fetchSupportThreads,
  sendSupportReply,
  type SupportMessageItem,
  type SupportThreadItem,
} from "@/lib/api";
import { useSupport } from "@/lib/support-context";
import { MessageReadTicks } from "../../components/message-read-ticks";
import { cardClass } from "../../components/auth-ui";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export function SupportClient() {
  const searchParams = useSearchParams();
  const threadFromUrl = searchParams.get("thread");
  const { unreadThreads, refresh } = useSupport();
  const [threads, setThreads] = useState<SupportThreadItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<SupportMessageItem[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const selected = threads.find((t) => t.id === selectedId) ?? null;

  const loadThreads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSupportThreads(50);
      setThreads(data);
      if (threadFromUrl && data.some((t) => t.id === threadFromUrl)) {
        setSelectedId(threadFromUrl);
      } else if (!selectedId && data.length > 0) {
        setSelectedId(data[0].id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  }, [selectedId, threadFromUrl]);

  const loadMessages = useCallback(
    async (threadId: string) => {
      try {
        const data = await fetchSupportMessages(threadId);
        setMessages(data);
        await refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "خطا");
      }
    },
    [refresh],
  );

  useEffect(() => {
    void loadThreads();
    const id = setInterval(() => void loadThreads(), 15_000);
    return () => clearInterval(id);
  }, [loadThreads]);

  useEffect(() => {
    if (!selectedId) return;
    void loadMessages(selectedId);
    const id = setInterval(() => void loadMessages(selectedId), 10_000);
    return () => clearInterval(id);
  }, [selectedId, loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    if (!selectedId || !draft.trim()) return;
    setSending(true);
    setError(null);
    try {
      const res = await sendSupportReply(selectedId, draft.trim());
      if (res.message) {
        setMessages((prev) =>
          prev.some((m) => m.id === res.message.id) ? prev : [...prev, res.message],
        );
      }
      setDraft("");
      void loadThreads();
      void refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در ارسال");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">تیکت‌های پشتیبانی</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            گفتگو با کاربران Sarafy — {unreadThreads} تیکت خوانده‌نشده
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadThreads()}
          className="rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground transition hover:bg-hover"
        >
          بروزرسانی
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div
        className={`${cardClass} flex h-[calc(100vh-220px)] min-h-[420px] overflow-hidden p-0`}
      >
        <aside className="w-full max-w-xs shrink-0 overflow-y-auto border-e border-border">
          {loading && (
            <p className="p-4 text-sm text-muted-foreground">در حال بارگذاری…</p>
          )}
          {!loading && threads.length === 0 && (
            <p className="p-4 text-sm text-muted-foreground">تیکت بازی نیست</p>
          )}
          {threads.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedId(t.id)}
              className={`w-full border-b border-border-subtle px-4 py-3 text-start transition hover:bg-hover ${
                selectedId === t.id ? "bg-hover" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-foreground">{t.userName}</span>
                {t.adminUnread > 0 && (
                  <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {t.adminUnread}
                  </span>
                )}
              </div>
              {t.subject && (
                <p className="mt-1 truncate text-xs font-medium text-foreground/80">
                  {t.subject}
                </p>
              )}
              <p className="mt-0.5 truncate text-xs text-muted-foreground" dir="ltr">
                {t.userPhone}
              </p>
              {t.lastMessage && (
                <p className="mt-1 truncate text-xs text-muted-foreground">{t.lastMessage}</p>
              )}
            </button>
          ))}
        </aside>

        <section className="flex flex-1 flex-col">
          {!selected ? (
            <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
              یک تیکت را انتخاب کنید
            </div>
          ) : (
            <>
              <header className="border-b border-border px-4 py-3">
                <p className="font-medium text-foreground">{selected.userName}</p>
                <p className="text-xs text-muted-foreground" dir="ltr">
                  {selected.userPhone}
                </p>
                {selected.subject && (
                  <p className="mt-1 text-sm text-foreground/80">{selected.subject}</p>
                )}
                <Link
                  href={`/users?search=${encodeURIComponent(selected.userPhone)}`}
                  className="mt-1 inline-block text-xs text-cyan-600 hover:underline dark:text-cyan-400"
                >
                  جستجوی کاربر
                </Link>
              </header>

              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.senderType === "admin" ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                        m.senderType === "admin"
                          ? "bg-cyan-500/10 text-foreground"
                          : "bg-surface-elevated text-foreground"
                      }`}
                    >
                      <p className="mb-1 text-[10px] text-muted-foreground">
                        {m.senderName ?? (m.senderType === "admin" ? "پشتیبانی" : "کاربر")}
                      </p>
                      <p className="whitespace-pre-wrap">{m.body}</p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="text-[10px] text-muted-foreground">
                          {new Date(m.createdAt).toLocaleString("fa-IR")}
                        </p>
                        <MessageReadTicks message={m} perspective="admin" />
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              <div className="border-t border-border p-4">
                <div className="flex gap-2">
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleSend();
                      }
                    }}
                    rows={2}
                    placeholder="پاسخ پشتیبانی…"
                    className="flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-cyan-500/50"
                  />
                  <button
                    type="button"
                    disabled={sending || !draft.trim()}
                    onClick={() => void handleSend()}
                    className="self-end rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
                  >
                    {sending ? "…" : "ارسال"}
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
