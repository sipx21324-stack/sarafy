"use client";

import { ThemeProvider, useTheme } from "@/app/[locale]/_components/theme-provider";
import { SupportChatWidget } from "@/app/[locale]/components/support-chat-widget";
import { isRtlLocale, type Locale } from "@/i18n/routing";
import { useLocale } from "next-intl";
import NextTopLoader from "nextjs-toploader";
import { ToastContainer } from "react-toastify";

type AppProvidersProps = {
  children: React.ReactNode;
};

function ToastHost() {
  const locale = useLocale() as Locale;
  const rtl = isRtlLocale(locale);
  const { theme } = useTheme();

  return (
    <ToastContainer
      position={rtl ? "top-left" : "top-right"}
      rtl={rtl}
      theme={theme}
      newestOnTop
      limit={4}
      pauseOnFocusLoss
      draggable
      toastClassName="sarafy-toast"
      progressClassName="sarafy-toast-progress"
    />
  );
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <NextTopLoader
        color="#f59e0b"
        initialPosition={0.08}
        crawlSpeed={180}
        height={3}
        crawl
        showSpinner
        easing="ease"
        speed={280}
        shadow="0 0 12px #f59e0b,0 0 6px #22d3ee"
        zIndex={1600}
        showAtBottom={false}
      />
      {children}
      <SupportChatWidget />
      <ToastHost />
    </ThemeProvider>
  );
}
