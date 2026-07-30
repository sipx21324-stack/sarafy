"use client";

import {
  appendAiMessage,
  createSupportTicket,
  getAiChat,
  getSupportThreadMessages,
  getSupportTickets,
  sarafyAiReply,
  type AiChatMessage,
  type SupportTicket,
} from "@/lib/support-chat";
import { getAuthToken, type SupportMessage } from "@/lib/api";
import { useRouter } from "@/i18n/routing";
import { Bot, MessageSquare, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { DashboardPageHeader } from "../_components/dashboard-shell";

type Tab = "tickets" | "ai";

export default function TicketsPage() {
  const t = useTranslations("dashboard");
  const tChat = useTranslations("supportChat");
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("tickets");
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [threadMessages, setThreadMessages] = useState<SupportMessage[]>([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>([]);
  const [aiInput, setAiInput] = useState("");
  const [aiTyping, setAiTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const refresh = useCallback(async () => {
    setTickets(await getSupportTickets());
    setThreadMessages(await getSupportThreadMessages());
    setAiMessages(getAiChat());
  }, []);

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace("/auth");
      return;
    }
    void refresh().then(() => setReady(true));
    const onChange = () => void refresh();
    window.addEventListener("sarafy-support-change", onChange);
    return () => window.removeEventListener("sarafy-support-change", onChange);
  }, [refresh, router]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiMessages, aiTyping, tab]);

  function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) {
      toast.error(tChat("ticketRequired"));
      return;
    }
    void (async () => {
      try {
        await createSupportTicket(subject.trim(), body.trim());
        setSubject("");
        setBody("");
        toast.success(tChat("ticketSent"));
        await refresh();
      } catch {
        toast.error(tChat("ticketRequired"));
      }
    })();
  }

  async function sendAi() {
    const text = aiInput.trim();
    if (!text || aiTyping) return;
    setAiInput("");
    appendAiMessage("user", text);
    refresh();
    setAiTyping(true);
    await new Promise((r) => setTimeout(r, 500));
    appendAiMessage("assistant", sarafyAiReply(text));
    setAiTyping(false);
    refresh();
  }

  if (!ready) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center px-4">
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-8 sm:px-8">
      <DashboardPageHeader title={t("ticketsTitle")} subtitle={t("ticketsSubtitle")} />

      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={() => setTab("tickets")}
          className={`rounded-xl px-4 py-2 text-sm transition ${
            tab === "tickets"
              ? "bg-gradient-to-l from-amber-500 to-amber-600 font-semibold text-accent-on"
              : "border border-border-subtle text-muted-foreground hover:bg-hover"
          }`}
        >
          {tChat("tabSupport")}
        </button>
        <button
          type="button"
          onClick={() => setTab("ai")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm transition ${
            tab === "ai"
              ? "bg-gradient-to-l from-cyan-500 to-cyan-600 font-semibold text-accent-on"
              : "border border-border-subtle text-muted-foreground hover:bg-hover"
          }`}
        >
          <Bot className="h-4 w-4" />
          {tChat("tabAi")}
        </button>
      </div>

      {tab === "tickets" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={submitTicket}
            className="rounded-2xl border border-border-subtle bg-surface p-5"
          >
            <h3 className="flex items-center gap-2 font-medium text-foreground">
              <MessageSquare className="h-4 w-4 text-cyan-500" />
              {t("ticketsNew")}
            </h3>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={tChat("subjectPlaceholder")}
              className="mt-4 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-cyan-500/50"
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={5}
              placeholder={tChat("bodyPlaceholder")}
              className="mt-3 w-full resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-cyan-500/50"
            />
            <button
              type="submit"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-emerald-500 to-teal-600 px-5 py-2.5 text-sm font-semibold text-accent-on"
            >
              <Send className="h-4 w-4" />
              {tChat("submitTicket")}
            </button>
          </form>

          <div className="rounded-2xl border border-border-subtle bg-surface p-5">
            <h3 className="font-medium text-foreground">{tChat("myTickets")}</h3>
            {tickets.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">{t("ticketsEmpty")}</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {tickets.map((tk) => (
                  <li
                    key={tk.id}
                    className="rounded-xl border border-border-subtle bg-surface-elevated p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-foreground">{tk.subject}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] ${
                          tk.status === "open"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-300"
                            : "bg-zinc-500/10 text-muted-foreground"
                        }`}
                      >
                        {tk.status === "open" ? t("ticketsStatusOpen") : t("ticketsStatusClosed")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{tk.body}</p>
                  </li>
                ))}
              </ul>
            )}
            {threadMessages.length > 0 && (
              <div className="mt-6 border-t border-border-subtle pt-4">
                <h4 className="text-sm font-medium text-foreground">{t("ticketsConversation")}</h4>
                <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto">
                  {threadMessages.map((m) => (
                    <li
                      key={m.id}
                      className={`rounded-xl px-3 py-2 text-sm ${
                        m.senderType === "admin"
                          ? "bg-cyan-500/10 text-foreground"
                          : "bg-surface-elevated text-muted-foreground"
                      }`}
                    >
                      <p className="text-[10px] text-muted-foreground">
                        {m.senderName ?? (m.senderType === "admin" ? "پشتیبانی" : "شما")}
                      </p>
                      <p className="mt-0.5 whitespace-pre-wrap">{m.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "ai" && (
        <div className="flex h-[min(520px,calc(100dvh-16rem))] flex-col rounded-2xl border border-border-subtle bg-surface">
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {aiMessages.length === 0 && (
              <p className="text-sm text-muted-foreground">{tChat("aiWelcome")}</p>
            )}
            {aiMessages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-gradient-to-l from-amber-500 to-amber-600 text-accent-on"
                      : "border border-border-subtle bg-surface-elevated text-foreground"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {aiTyping && (
              <p className="text-xs text-muted-foreground">{tChat("aiTyping")}</p>
            )}
            <div ref={chatEndRef} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendAi();
            }}
            className="flex gap-2 border-t border-border-subtle p-3"
          >
            <input
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder={tChat("aiPlaceholder")}
              className="min-w-0 flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-cyan-500/50"
            />
            <button
              type="submit"
              disabled={aiTyping}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-l from-cyan-500 to-cyan-600 text-accent-on disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
