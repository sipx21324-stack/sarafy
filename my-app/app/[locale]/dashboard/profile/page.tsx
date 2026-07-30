"use client";

import { fetchCapabilities, fetchMe, getAuthToken } from "@/lib/api";
import { useRouter } from "@/i18n/routing";
import { User } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { DashboardPageHeader } from "../_components/dashboard-shell";
import { PayoutCardsSection } from "./payout-cards-section";

export default function ProfilePage() {
  const t = useTranslations("dashboard");
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [kycLevel, setKycLevel] = useState(0);
  const [kycStatus, setKycStatus] = useState("PENDING");

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace("/auth");
      return;
    }

    void (async () => {
      try {
        const [me, caps] = await Promise.all([fetchMe(), fetchCapabilities("sarafy")]);
        setFullName(me.fullName);
        setPhone(me.phone);
        setEmail(me.email ?? "");
        setKycLevel(caps.kycLevel);
        setKycStatus(caps.kycStatus);
        localStorage.setItem("user", JSON.stringify(me));
      } catch {
        router.replace("/auth");
        return;
      }
      setReady(true);
    })();
  }, [router]);

  function save() {
    const raw = localStorage.getItem("user");
    if (raw) {
      try {
        const user = JSON.parse(raw) as Record<string, unknown>;
        user.fullName = fullName.trim() || t("guest");
        if (email.trim()) user.email = email.trim();
        localStorage.setItem("user", JSON.stringify(user));
      } catch {
        /* ignore */
      }
    }
    toast.success(t("profileSaved"));
  }

  if (!ready) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center px-4">
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      </div>
    );
  }

  const kycStatusKey: Record<string, "kycPending" | "kycApproved" | "kycRejected"> = {
    PENDING: "kycPending",
    APPROVED: "kycApproved",
    REJECTED: "kycRejected",
  };

  return (
    <div className="px-4 py-8 sm:px-8">
      <DashboardPageHeader title={t("profileTitle")} subtitle={t("profileSubtitle")} />

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-border-subtle bg-surface p-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs text-muted-foreground">{t("profileFullName")}</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-cyan-500/50"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">{t("profilePhone")}</label>
                <input
                  value={phone}
                  disabled
                  dir="ltr"
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-elevated px-4 py-2.5 text-sm text-muted-foreground"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">{t("profileEmail")}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  dir="ltr"
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-cyan-500/50"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={save}
              className="mt-6 rounded-xl bg-gradient-to-l from-amber-500 to-amber-600 px-6 py-2.5 text-sm font-semibold text-accent-on"
            >
              {t("profileSave")}
            </button>
          </div>

          <PayoutCardsSection />
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface p-5">
          <div className="flex items-center gap-2 text-muted-foreground">
            <User className="h-4 w-4" />
            <p className="text-xs">{t("profileKycTitle")}</p>
          </div>
          <p className="mt-2 text-3xl font-bold text-foreground">
            {t("kycLevel", { level: kycLevel })}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {t(kycStatusKey[kycStatus] ?? "kycPending")}
          </p>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            {t("profileKycHint")}
          </p>
        </div>
      </div>
    </div>
  );
}
