import type { SupportMessageItem } from "@/lib/api";

export function MessageReadTicks({
  message,
  perspective,
}: {
  message: SupportMessageItem;
  perspective: "admin" | "user";
}) {
  if (perspective === "admin" && message.senderType === "admin") {
    return (
      <span
        className={`inline-flex text-[11px] leading-none ${
          message.isRead ? "text-cyan-600 dark:text-cyan-400" : "text-muted-foreground"
        }`}
        title={message.isRead ? "دیده شد" : "ارسال شد"}
      >
        {message.isRead ? "✓✓" : "✓"}
      </span>
    );
  }

  if (perspective === "admin" && message.senderType === "user" && message.isRead) {
    return (
      <span className="text-[10px] text-muted-foreground" title="شما این پیام را دیدید">
        ✓✓
      </span>
    );
  }

  return null;
}
