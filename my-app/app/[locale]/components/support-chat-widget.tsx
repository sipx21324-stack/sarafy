"use client";

import {
  appendAiMessage,
  createSupportTicket,
  getAiChat,
  getSupportTickets,
  sarafyAiReply,
  type AiChatMessage,
  type SupportTicket,
} from "@/lib/support-chat";
import { getAuthToken } from "@/lib/api";
import { Link } from "@/i18n/routing";
import { Bot, MessageCircle, Send, UserRound, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

type Tab = "support" | "ai";

export function SupportChatWidget() {
  const t = useTranslations("supportChat");
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("ai");
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>([]);
  const [aiInput, setAiInput] = useState("");
  const [aiTyping, setAiTyping] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const refresh = useCallback(async () => {
    setTickets(await getSupportTickets());
    setAiMessages(getAiChat());
    setLoggedIn(!!getAuthToken());
  }, []);

  useEffect(() => {
    void refresh();
    const onChange = () => void refresh();
    window.addEventListener("sarafy-support-change", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("sarafy-support-change", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [refresh]);

  useEffect(() => {
    if (open) chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiMessages, aiTyping, open, tab]);

  function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) {
      toast.error(t("ticketRequired"));
      return;
    }
    void (async () => {
      try {
        await createSupportTicket(subject.trim(), body.trim());
        setSubject("");
        setBody("");
        toast.success(t("ticketSent"));
        await refresh();
      } catch {
        toast.error(t("ticketRequired"));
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

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-[1400] bg-black/40 backdrop-blur-[2px] sm:bg-transparent sm:backdrop-blur-none"
          aria-hidden
          onClick={() => setOpen(false)}
        />
      )}

      <div
        className={`fixed z-[1500] flex flex-col ${
          open
            ? "inset-x-3 bottom-3 top-auto h-[min(560px,calc(100dvh-5.5rem))] sm:inset-x-auto sm:bottom-24 sm:end-6 sm:start-auto sm:h-[min(520px,calc(100dvh-8rem))] sm:w-[380px]"
            : "bottom-5 end-5 sm:bottom-6 sm:end-6"
        }`}
      >
        {open && (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-black/30">
            <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated px-4 py-3">
              <div>
                <p className="text-sm font-bold text-foreground">{t("title")}</p>
                <p className="text-[11px] text-muted-foreground">{t("subtitle")}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-hover hover:text-foreground"
                aria-label={t("close")}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex gap-1 border-b border-border-subtle px-3 py-2">
              <button
                type="button"
                onClick={() => setTab("ai")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-medium transition ${
                  tab === "ai"
                    ? "bg-accent/15 text-accent"
                    : "text-muted-foreground hover:bg-hover"
                }`}
              >
                <Bot className="h-3.5 w-3.5" />
                {t("tabAi")}
              </button>
              <button
                type="button"
                onClick={() => setTab("support")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-medium transition ${
                  tab === "support"
                    ? "bg-accent-cyan/15 text-accent-cyan"
                    : "text-muted-foreground hover:bg-hover"
                }`}
              >
                <UserRound className="h-3.5 w-3.5" />
                {t("tabSupport")}
              </button>
            </div>

            {tab === "ai" && (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
                  {aiMessages.length === 0 && (
                    <p className="py-6 text-center text-xs text-muted-foreground">
                      {t("aiWelcome")}
                    </p>
                  )}
                  {aiMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.role === "user" ? "justify-start" : "justify-end"}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                          m.role === "user"
                            ? "bg-hover text-foreground"
                            : "bg-gradient-to-l from-amber-500/90 to-cyan-600/90 text-[#06080d]"
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}
                  {aiTyping && (
                    <p className="text-center text-[11px] text-muted-foreground">
                      {t("aiTyping")}
                    </p>
                  )}
                  <div ref={chatEndRef} />
                </div>
                <div className="flex gap-2 border-t border-border-subtle p-3">
                  <input
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void sendAi();
                      }
                    }}
                    placeholder={t("aiPlaceholder")}
                    className="min-w-0 flex-1 rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-accent/50"
                  />
                  <button
                    type="button"
                    onClick={() => void sendAi()}
                    disabled={aiTyping}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-on disabled:opacity-50"
                    aria-label={t("send")}
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {tab === "support" && (
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3">
                {!loggedIn && (
                  <p className="mb-3 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-200">
                    {t("loginHint")}{" "}
                    <Link href="/login" className="font-semibold underline">
                      {t("loginLink")}
                    </Link>
                  </p>
                )}

                <form onSubmit={submitTicket} className="space-y-2">
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={t("subjectPlaceholder")}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-accent-cyan/50"
                  />
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder={t("bodyPlaceholder")}
                    rows={3}
                    className="w-full resize-none rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-accent-cyan/50"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-gradient-to-l from-cyan-600 to-cyan-500 py-2 text-xs font-semibold text-white"
                  >
                    {t("submitTicket")}
                  </button>
                </form>

                {tickets.length > 0 && (
                  <div className="mt-4 border-t border-border-subtle pt-3">
                    <p className="mb-2 text-[11px] font-semibold text-muted-foreground">
                      {t("myTickets")}
                    </p>
                    <ul className="max-h-36 space-y-2 overflow-y-auto">
                      {tickets.map((tk) => (
                        <li
                          key={tk.id}
                          className="rounded-xl border border-border-subtle bg-surface-elevated px-3 py-2"
                        >
                          <p className="text-xs font-medium">{tk.subject}</p>
                          <p className="mt-0.5 line-clamp-2 text-[10px] text-muted-foreground">
                            {tk.body}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`ms-auto flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition hover:scale-105 active:scale-95 ${
            open
              ? "bg-surface-elevated text-foreground ring-2 ring-border"
              : "bg-gradient-to-br from-amber-500 to-cyan-600 text-[#06080d] shadow-cyan-500/25"
          }`}
          aria-label={open ? t("close") : t("open")}
          aria-expanded={open}
        >
          {open ? (
            <X className="h-6 w-6" />
          ) : (
            <MessageCircle className="h-6 w-6" />
          )}
        </button>
      </div>
    </>
  );
}
