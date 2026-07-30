"use client";

import { Link } from "@/i18n/routing";
import {
  ArrowLeftRight,
  Bot,
  ChevronDown,
  Code2,
  Coins,
  Droplets,
  Gem,
  Globe,
  GraduationCap,
  LineChart,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type NavTranslator = ReturnType<typeof useTranslations<"nav">>;
function navT(t: NavTranslator, key: string) {
  return t(key as Parameters<NavTranslator>[0]);
}

type NavLinkItem = {
  href: string;
  labelKey: string;
  descKey?: string;
  icon: LucideIcon;
  accent?: string;
};

type NavGroup = {
  id: string;
  labelKey: string;
  icon: LucideIcon;
  items?: NavLinkItem[];
  soon?: boolean;
};

const TRADE_ITEMS: NavLinkItem[] = [
  {
    href: "/wallet",
    labelKey: "tradeWallet",
    descKey: "tradeWalletDesc",
    icon: Wallet,
    accent: "text-amber-500 dark:text-amber-400",
  },
  {
    href: "/spot",
    labelKey: "tradeSpot",
    descKey: "tradeSpotDesc",
    icon: ArrowLeftRight,
    accent: "text-cyan-400",
  },
  {
    href: "/futures",
    labelKey: "tradeFutures",
    descKey: "tradeFuturesDesc",
    icon: Zap,
    accent: "text-violet-400",
  },
  {
    href: "/prop",
    labelKey: "tradeProp",
    descKey: "tradePropDesc",
    icon: LineChart,
    accent: "text-amber-400",
  },
  {
    href: "/practice",
    labelKey: "tradePractice",
    descKey: "tradePracticeDesc",
    icon: GraduationCap,
    accent: "text-emerald-400",
  },
];

const NAV_GROUPS: NavGroup[] = [
  {
    id: "trade",
    labelKey: "trade",
    icon: ArrowLeftRight,
    items: TRADE_ITEMS,
  },
  {
    id: "forex",
    labelKey: "forexCommunity",
    icon: TrendingUp,
    items: [
      {
        href: "/gold",
        labelKey: "forexGold",
        descKey: "forexGoldDesc",
        icon: Gem,
        accent: "text-amber-500 dark:text-amber-400",
      },
      {
        href: "/oil",
        labelKey: "forexOil",
        descKey: "forexOilDesc",
        icon: Droplets,
        accent: "text-orange-500 dark:text-orange-400",
      },
    ],
  },
  {
    id: "dex",
    labelKey: "dex",
    icon: Coins,
    soon: true,
  },
  {
    id: "ai",
    labelKey: "ai",
    icon: Sparkles,
    items: [
      {
        href: "/auto-trade",
        labelKey: "aiAutoTrade",
        descKey: "aiAutoTradeDesc",
        icon: Bot,
        accent: "text-emerald-400",
      },
      {
        href: "#",
        labelKey: "aiAgentMarket",
        descKey: "aiAgentMarketDesc",
        icon: Sparkles,
        accent: "text-fuchsia-400",
      },
    ],
  },
  {
    id: "more",
    labelKey: "more",
    icon: Wallet,
    items: [
      {
        href: "/sib-wallet",
        labelKey: "sibWallet",
        icon: Wallet,
        accent: "text-amber-400",
      },
      {
        href: "/nowpayments",
        labelKey: "nowpayments",
        icon: Globe,
        accent: "text-sky-400",
      },
      {
        href: "/platform-api",
        labelKey: "platformApi",
        icon: Code2,
        accent: "text-zinc-400",
      },
      {
        href: "/sib-coin",
        labelKey: "sibCoin",
        icon: Coins,
        accent: "text-orange-400",
      },
    ],
  },
];

function SoonBadge({ label }: { label: string }) {
  return (
    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-400">
      {label}
    </span>
  );
}

function NavDropdown({
  group,
  isActive,
  onClose,
}: {
  group: NavGroup;
  isActive: (href: string) => boolean;
  onClose?: () => void;
}) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onPointerDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const hasActiveChild = group.items?.some((item) => isActive(item.href));

  return (
    <div
      ref={ref}
      className="relative flex h-full items-stretch"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex h-full items-center gap-1.5 border-b-2 px-4 text-sm font-medium transition ${
          hasActiveChild || open
            ? "border-cyan-500 text-foreground dark:border-cyan-400"
            : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
        }`}
      >
        <group.icon className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
        {navT(t, group.labelKey)}
        <ChevronDown
          className={`h-3.5 w-3.5 opacity-60 transition ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open && group.items && (
        <div className="absolute start-0 top-[calc(100%+1px)] z-50 min-w-[280px] overflow-hidden rounded-b-xl border border-border bg-surface-elevated py-2 shadow-2xl shadow-black/20 dark:shadow-black/60">
          {group.items.map((item) => {
            const Icon = item.icon;
            const soon = item.href === "#";
            const active = !soon && isActive(item.href);
            const inner = (
              <>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-hover ${item.accent ?? "text-muted-foreground"}`}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      {navT(t, item.labelKey)}
                    </span>
                    {soon && <SoonBadge label={t("soon")} />}
                  </span>
                  {item.descKey && (
                    <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                      {item.descKey ? navT(t, item.descKey) : null}
                    </span>
                  )}
                </span>
              </>
            );

            if (soon) {
              return (
                <div
                  key={item.labelKey}
                  className="flex cursor-not-allowed items-start gap-3 px-4 py-2.5 opacity-70"
                >
                  {inner}
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  setOpen(false);
                  onClose?.();
                }}
                className={`flex items-start gap-3 px-4 py-2.5 transition hover:bg-hover ${
                  active ? "bg-cyan-500/10" : ""
                }`}
              >
                {inner}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function NavSoonItem({ group }: { group: NavGroup }) {
  const t = useTranslations("nav");
  return (
    <div className="inline-flex h-full cursor-not-allowed items-center gap-2 border-b-2 border-transparent px-4 text-sm font-medium text-muted-foreground">
      <group.icon className="h-4 w-4 shrink-0 opacity-60" aria-hidden />
      {navT(t, group.labelKey)}
      <SoonBadge label={t("soon")} />
    </div>
  );
}

export function ExchangeNavMenu({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  const isActive = useCallback(
    (href: string) => {
      if (href === "#") return false;
      const base = href.split("?")[0].replace(/^\//, "");
      if (!base) return false;
      const pattern = new RegExp(`(^|/)${base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(/|$|\\?)`);
      return pattern.test(pathname);
    },
    [pathname],
  );

  return (
    <>
      <nav
        className="hidden h-12 w-full items-stretch lg:flex"
        aria-label={t("mainAria")}
      >
        {NAV_GROUPS.map((group) => {
          if (group.soon) {
            return <NavSoonItem key={group.id} group={group} />;
          }
          if (group.items) {
            return (
              <NavDropdown
                key={group.id}
                group={group}
                isActive={isActive}
                onClose={onNavigate}
              />
            );
          }
          return null;
        })}
      </nav>

      <nav
        className="flex flex-col gap-1 lg:hidden"
        aria-label={t("mobileAria")}
      >
        {NAV_GROUPS.map((group) => (
          <div
            key={group.id}
            className="rounded-xl border border-border-subtle bg-hover/50"
          >
            <div className="flex items-center gap-2 border-b border-border-subtle px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <group.icon className="h-3.5 w-3.5" aria-hidden />
              {navT(t, group.labelKey)}
              {group.soon && <SoonBadge label={t("soon")} />}
            </div>
            {group.items ? (
              <ul className="py-1">
                {group.items.map((item) => {
                  const soon = item.href === "#";
                  return (
                    <li key={item.labelKey}>
                      {soon ? (
                        <span className="flex items-center justify-between px-3 py-2 text-sm text-muted-foreground">
                          {navT(t, item.labelKey)}
                          <SoonBadge label={t("soon")} />
                        </span>
                      ) : (
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          className={`block px-3 py-2.5 transition hover:bg-hover ${
                            isActive(item.href)
                              ? "text-cyan-600 dark:text-cyan-400"
                              : "text-foreground/80"
                          }`}
                        >
                          <span className="font-medium">{navT(t, item.labelKey)}</span>
                          {item.descKey && (
                            <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                              {navT(t, item.descKey)}
                            </span>
                          )}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : group.soon ? (
              <p className="px-3 py-2 text-xs text-muted-foreground">{t("soonHint")}</p>
            ) : null}
          </div>
        ))}
      </nav>
    </>
  );
}
