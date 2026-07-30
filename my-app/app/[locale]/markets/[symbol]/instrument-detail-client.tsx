"use client";

import { AssetIcon } from "@/app/[locale]/markets/components/asset-icon";
import { Link } from "@/i18n/routing";
import {
  fetchInstrumentDetail,
  fetchInstrumentNews,
  fetchInstrumentSquare,
  getAuthToken,
  getStoredUser,
  postInstrumentSquare,
  type InstrumentDetail,
  type SquarePost,
  type TradableNewsItem,
} from "@/lib/api";
import { decodeSymbolSlug, encodeSymbolSlug } from "@/lib/symbol-slug";
import { ArrowLeft, ExternalLink, Heart, RefreshCw, Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";

type Tab = "info" | "trading" | "square" | "news";

function StatRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border-subtle py-3 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-end text-sm font-medium text-foreground tabular-nums" dir="ltr">
        {value ?? "—"}
      </span>
    </div>
  );
}

function fmtUsd(v: string | null | undefined) {
  if (!v) return "—";
  const n = Number(v);
  if (Number.isNaN(n)) return v;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(2)}K`;
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

function fmtPct(v: string | null | undefined) {
  if (!v) return "—";
  const n = Number(v);
  if (Number.isNaN(n)) return v;
  return `${(n * 100).toFixed(3)}%`;
}

function fmtPctDirect(v: string | null | undefined) {
  if (!v) return "—";
  const n = Number(v);
  if (Number.isNaN(n)) return v;
  return `${n}%`;
}

export function InstrumentDetailClient({ symbolSlug }: { symbolSlug: string }) {
  const locale = useLocale();
  const t = useTranslations("instrumentDetail");
  const isFa = locale === "fa";
  const symbol = decodeSymbolSlug(symbolSlug);

  const [tab, setTab] = useState<Tab>("info");
  const [detail, setDetail] = useState<InstrumentDetail | null>(null);
  const [square, setSquare] = useState<SquarePost[]>([]);
  const [news, setNews] = useState<TradableNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [postBody, setPostBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [price, setPrice] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [d, sq, nw] = await Promise.all([
        fetchInstrumentDetail(symbolSlug),
        fetchInstrumentSquare(symbolSlug),
        fetchInstrumentNews(symbolSlug),
      ]);
      setDetail(d);
      setSquare(sq.posts.length ? sq.posts : d.squarePreview);
      setNews(nw.length ? nw : d.newsPreview);

      try {
        const res = await fetch("/api/markets/zero-market", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as {
            markets?: { symbol: string; priceUsdt: number | null }[];
          };
          const m = data.markets?.find((x) => x.symbol === symbol);
          setPrice(m?.priceUsdt ?? null);
        }
      } catch {
        /* optional */
      }
    } catch {
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [symbolSlug, symbol]);

  useEffect(() => {
    void load();
  }, [load]);

  const submitPost = async () => {
    if (!postBody.trim() || !getAuthToken()) return;
    setPosting(true);
    try {
      const post = await postInstrumentSquare(symbolSlug, postBody.trim());
      setSquare((prev) => [post, ...prev]);
      setPostBody("");
    } catch {
      /* login required */
    } finally {
      setPosting(false);
    }
  };

  const inst = detail?.instrument;
  const info = detail?.marketInfo;
  const params = detail?.tradingParams;
  const user = getStoredUser();

  const tabs: { id: Tab; label: string }[] = [
    { id: "info", label: t("tabInfo") },
    { id: "trading", label: t("tabTrading") },
    { id: "square", label: t("tabSquare") },
    { id: "news", label: t("tabNews") },
  ];

  if (loading && !detail) {
    return (
      <div className="py-20 text-center text-muted-foreground">{t("loading")}</div>
    );
  }

  if (!inst) {
    return (
      <div className="py-20 text-center text-muted-foreground">{t("notFound")}</div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/markets/overview"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("back")}
        </Link>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <AssetIcon
            baseAsset={inst.baseAsset}
            iconUrl={inst.iconUrl}
            iconResolved={inst.iconResolved}
            size={48}
          />
          <div>
            <h1 className="text-2xl font-bold text-foreground" dir="ltr">
              {inst.symbol}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isFa ? inst.nameFa : inst.nameEn}
            </p>
            {price != null && (
              <p className="mt-1 text-lg font-semibold tabular-nums text-foreground" dir="ltr">
                ${price.toLocaleString("en-US", { maximumFractionDigits: 6 })}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-border-subtle px-3 py-2 text-sm text-muted-foreground hover:bg-hover"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {t("refresh")}
        </button>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-border-subtle">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`border-b-2 px-4 py-2.5 text-sm transition ${
              tab === item.id
                ? "border-amber-500 font-semibold text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "info" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border-subtle bg-surface p-5">
            <h2 className="mb-2 font-semibold text-foreground">{t("marketStats")}</h2>
            <StatRow label={t("rank")} value={info?.rank ? `#${info.rank}` : "—"} />
            <StatRow label={t("marketCap")} value={fmtUsd(info?.marketCapUsd)} />
            <StatRow label={t("fdv")} value={fmtUsd(info?.fullyDilutedCapUsd)} />
            <StatRow label={t("volume24h")} value={fmtUsd(info?.volume24hUsd)} />
            <StatRow label={t("circulating")} value={info?.circulatingSupply} />
            <StatRow label={t("totalSupply")} value={info?.totalSupply} />
            <StatRow
              label={t("platformConc")}
              value={info?.platformConcentration ? `${info.platformConcentration}%` : "—"}
            />
            <StatRow label={t("ath")} value={fmtUsd(info?.historicalHighUsd)} />
            <StatRow label={t("atl")} value={fmtUsd(info?.historicalLowUsd)} />
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-border-subtle bg-surface p-5">
              <h2 className="mb-3 font-semibold text-foreground">{t("links")}</h2>
              <div className="flex flex-col gap-2">
                {info?.websiteUrl && (
                  <a
                    href={info.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-between rounded-lg border border-border-subtle px-4 py-2.5 text-sm hover:bg-hover"
                  >
                    {t("website")}
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  </a>
                )}
                {info?.explorerUrl && (
                  <a
                    href={info.explorerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-between rounded-lg border border-border-subtle px-4 py-2.5 text-sm hover:bg-hover"
                  >
                    {t("explorer")}
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  </a>
                )}
                {!info?.websiteUrl && !info?.explorerUrl && (
                  <p className="text-sm text-muted-foreground">{t("noLinks")}</p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-border-subtle bg-surface p-5">
              <h2 className="mb-2 font-semibold text-foreground">{t("intro")}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {(isFa ? info?.introFa : info?.introEn) ?? t("noIntro")}
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === "trading" && params && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border-subtle bg-surface p-5">
            <h2 className="mb-2 font-semibold text-foreground">{t("limits")}</h2>
            <StatRow
              label={t("minLeverage")}
              value={`${params.minLeverage}x`}
            />
            <StatRow
              label={t("maxLeverage")}
              value={`${params.maxLeverage}x`}
            />
            <StatRow
              label={t("minTrade")}
              value={
                params.minTradeAmount
                  ? `${params.minTradeAmount} ${inst.baseAsset}`
                  : "—"
              }
            />
            <StatRow
              label={t("maxTrade")}
              value={
                params.maxTradeAmount
                  ? `${params.maxTradeAmount} ${inst.baseAsset}`
                  : "—"
              }
            />
            <StatRow label={t("minNotional")} value={fmtUsd(params.minNotionalUsd)} />
            <StatRow label={t("maxNotional")} value={fmtUsd(params.maxNotionalUsd)} />
            <StatRow label={t("pricePrecision")} value={params.pricePrecision} />
            <StatRow label={t("qtyPrecision")} value={params.qtyPrecision} />
            <StatRow label={t("maxOpenOrders")} value={params.maxOpenOrders} />
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface p-5">
            <h2 className="mb-2 font-semibold text-foreground">{t("fees")}</h2>
            <StatRow label={t("makerFee")} value={fmtPct(params.makerCommissionPct)} />
            <StatRow label={t("takerFee")} value={fmtPct(params.takerCommissionPct)} />
            <StatRow
              label={t("liquidationFee")}
              value={fmtPctDirect(params.liquidationFeePct)}
            />
            <StatRow
              label={t("limitBuyCap")}
              value={fmtPctDirect(params.limitBuyCapPct)}
            />
            <StatRow
              label={t("limitSellFloor")}
              value={fmtPctDirect(params.limitSellFloorPct)}
            />
            <StatRow
              label={t("marketOrderCap")}
              value={fmtPctDirect(params.marketOrderCapPct)}
            />
            <StatRow
              label={t("minPriceMove")}
              value={params.minPriceMovement ?? "—"}
            />
          </div>
        </div>
      )}

      {tab === "square" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {square.length === 0 && (
              <p className="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted-foreground">
                {t("squareEmpty")}
              </p>
            )}
            {square.map((post) => (
              <article
                key={post.id}
                className="rounded-xl border border-border-subtle bg-surface p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {post.authorName}
                  </span>
                  <time className="text-xs text-muted-foreground" dir="ltr">
                    {new Date(post.createdAt).toLocaleString(locale)}
                  </time>
                </div>
                <p className="text-sm leading-relaxed text-foreground">{post.body}</p>
                <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                  <Heart className="h-3.5 w-3.5" />
                  {post.likes}
                </div>
              </article>
            ))}
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface p-4">
            <h3 className="mb-3 font-semibold text-foreground">{t("shareInsight")}</h3>
            {user ? (
              <>
                <textarea
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  rows={4}
                  placeholder={t("postPlaceholder")}
                  className="w-full resize-none rounded-lg border border-border-subtle bg-background px-3 py-2 text-sm outline-none focus:border-amber-500/50"
                />
                <button
                  type="button"
                  disabled={posting || !postBody.trim()}
                  onClick={() => void submitPost()}
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-l from-amber-500 to-amber-600 px-4 py-2 text-sm font-semibold text-accent-on disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  {t("post")}
                </button>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("loginToPost")}{" "}
                <Link href="/login" className="text-amber-500 hover:underline">
                  {t("login")}
                </Link>
              </p>
            )}
          </div>
        </div>
      )}

      {tab === "news" && (
        <div className="space-y-3">
          {news.length === 0 && (
            <p className="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted-foreground">
              {t("newsEmpty")}
            </p>
          )}
          {news.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-border-subtle bg-surface p-4 transition hover:bg-hover/30"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-medium text-foreground">{item.title}</h3>
                <time className="text-xs text-muted-foreground" dir="ltr">
                  {new Date(item.publishedAt).toLocaleDateString(locale)}
                </time>
              </div>
              {item.summary && (
                <p className="mt-2 text-sm text-muted-foreground">{item.summary}</p>
              )}
              <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                {item.source && <span>{item.source}</span>}
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-amber-500 hover:underline"
                  >
                    {t("readMore")}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </article>
          ))}
          <p className="text-xs text-muted-foreground">{t("newsApiNote")}</p>
        </div>
      )}

      {!detail?.registered && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-muted-foreground">
          {t("unregisteredNote")}
        </p>
      )}
    </div>
  );
}

export { encodeSymbolSlug };
