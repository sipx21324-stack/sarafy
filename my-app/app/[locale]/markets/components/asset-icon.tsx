"use client";

import { resolveIconUrl } from "@/lib/symbol-slug";
import { useState } from "react";

type Props = {
  baseAsset: string;
  iconUrl?: string | null;
  iconResolved?: string;
  size?: number;
  className?: string;
};

export function AssetIcon({
  baseAsset,
  iconUrl,
  iconResolved,
  size = 32,
  className = "",
}: Props) {
  const src = iconResolved || resolveIconUrl(baseAsset, iconUrl);
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400/25 to-cyan-500/25 text-xs font-bold text-foreground ${className}`}
        style={{ width: size, height: size }}
      >
        {baseAsset.slice(0, 2).toUpperCase()}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={baseAsset}
      width={size}
      height={size}
      className={`shrink-0 rounded-full bg-surface object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  );
}
