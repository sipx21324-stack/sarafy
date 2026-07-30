import {
  createSupportThread,
  fetchSupportMessages,
  fetchSupportThread,
  getAuthToken,
  sendSupportMessage,
} from "./api";

export type SupportTicket = {
  id: string;
  subject: string;
  body: string;
  status: "open" | "closed";
  createdAt: number;
};

export type AiChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  at: number;
};

const TICKETS_KEY = "sarafy-support-tickets";
const AI_KEY = "sarafy-ai-chat";

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getLocalSupportTickets(): SupportTicket[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(TICKETS_KEY);
    return raw ? (JSON.parse(raw) as SupportTicket[]) : [];
  } catch {
    return [];
  }
}

export async function getSupportTickets(): Promise<SupportTicket[]> {
  if (typeof window === "undefined") return [];
  if (!getAuthToken()) return getLocalSupportTickets();

  try {
    const thread = await fetchSupportThread();
    if (!thread) return [];
    return [
      {
        id: thread.id,
        subject: thread.subject ?? "پشتیبانی",
        body: thread.lastMessage ?? "",
        status: thread.status,
        createdAt: new Date(thread.createdAt).getTime(),
      },
    ];
  } catch {
    return getLocalSupportTickets();
  }
}

export async function createSupportTicket(
  subject: string,
  body: string,
): Promise<SupportTicket> {
  if (getAuthToken()) {
    const res = await createSupportThread(subject, body);
    window.dispatchEvent(new Event("sarafy-support-change"));
    return {
      id: res.thread.id,
      subject: res.thread.subject ?? subject,
      body,
      status: res.thread.status,
      createdAt: new Date(res.message.createdAt).getTime(),
    };
  }

  const ticket: SupportTicket = {
    id: uid(),
    subject,
    body,
    status: "open",
    createdAt: Date.now(),
  };
  const list = [ticket, ...getLocalSupportTickets()];
  localStorage.setItem(TICKETS_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("sarafy-support-change"));
  return ticket;
}

export async function getSupportThreadMessages() {
  if (!getAuthToken()) return [];
  const thread = await fetchSupportThread();
  if (!thread) return [];
  return fetchSupportMessages(thread.id);
}

export async function replyToSupportThread(body: string) {
  const thread = await fetchSupportThread();
  if (!thread) {
    return createSupportTicket("پشتیبانی", body);
  }
  await sendSupportMessage(thread.id, body);
  window.dispatchEvent(new Event("sarafy-support-change"));
}

export function getAiChat(): AiChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(AI_KEY);
    return raw ? (JSON.parse(raw) as AiChatMessage[]) : [];
  } catch {
    return [];
  }
}

export function appendAiMessage(role: AiChatMessage["role"], text: string) {
  const msg: AiChatMessage = { id: uid(), role, text, at: Date.now() };
  const list = [...getAiChat(), msg];
  localStorage.setItem(AI_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("sarafy-support-change"));
  return msg;
}

export function sarafyAiReply(input: string): string {
  const q = input.trim().toLowerCase();

  if (/kyc|احراز|هویت/.test(q)) {
    return "برای احراز هویت از منوی حساب کاربری وارد بخش KYC شوید. مدارک باید خوانا و کامل باشند؛ معمولاً تا ۲۴ ساعت بررسی می‌شود.";
  }
  if (/واریز|deposit|شارژ/.test(q)) {
    return "واریز رمزارز از کیف پول → واریز؛ واریز تومانی از «شارژ حساب». پس از تأیید شبکه، موجودی به‌روز می‌شود.";
  }
  if (/برداشت|withdraw/.test(q)) {
    return "برداشت از کیف پول در دسترس است. آدرس مقصد را دقیق وارد کنید. برداشت تومانی پس از تأیید KYC فعال می‌شود.";
  }
  if (/اسپات|spot|btc/.test(q)) {
    return "معاملات اسپات در بخش Spot — فعلاً BTC/USDT با ترمینال TradingView. برای خرید/فروش باید وارد حساب شوید.";
  }
  if (/فیچر|futures|اهرم|leverage/.test(q)) {
    return "معاملات فیچر با اهرم در بخش Futures. حتماً ریسک را مدیریت کنید؛ از حساب تمرینی (Practice) هم می‌توانید شروع کنید.";
  }
  if (/کارمزد|fee|commission/.test(q)) {
    return "کارمزد معاملات بسته به نوع بازار (اسپات/فیچر) متفاوت است. جزئیات در صفحه هر بازار نمایش داده می‌شود.";
  }
  if (/امنیت|security|2fa|دو.?مرحله/.test(q)) {
    return "فعال‌سازی ۲FA از تنظیمات امنیتی حساب توصیه می‌شود. هرگز رمز یا کد OTP را برای دیگران ارسال نکنید.";
  }
  if (/پشتیبانی|support|تیکت|human|انسان/.test(q)) {
    return "برای ارتباط با پشتیبان انسانی، تب «پشتیبانی» را باز کنید و تیکت ثبت کنید. تیم در ساعات اداری پاسخ می‌دهد.";
  }
  if (/سلام|hello|hi|درود/.test(q)) {
    return "سلام! من دستیار هوشمند Sarafy هستم. درباره KYC، واریز، برداشت، اسپات یا فیچر بپرسید.";
  }

  return "سؤال شما ثبت شد. برای KYC، واریز/برداشت، اسپات، فیچر یا اتصال به پشتیبان انسانی جزئیات بیشتری بنویسید — یا از تب پشتیبانی تیکت بزنید.";
}
