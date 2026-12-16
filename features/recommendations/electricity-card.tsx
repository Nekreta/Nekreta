"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import { useTranslations } from "next-intl";

import { BOIO_SOURCE_URL, type ElectricityEstimate } from "@/lib/electricity/boio";
import type { HomeType } from "@/lib/home-type";
import type { Property } from "@/types";

const KR = new Intl.NumberFormat("sv-SE", { maximumFractionDigits: 0 });

/** Rounds to the nearest 50 kr: the figure is a typical cost, not a quote. */
function perMonth(yearKr: number): string {
  return KR.format(Math.round(yearKr / 12 / 50) * 50);
}

/**
 * Typical electricity cost where the home is, from Boio El. Shows the apartment
 * or the house example depending on the kind of home, both when unknown, and
 * nothing when Boio has no figure for the town.
 */
export function ElectricityCard({ property, homeType }: { property: Property; homeType?: HomeType }) {
  const t = useTranslations("report.v2.electricity");
  const [estimate, setEstimate] = useState<ElectricityEstimate | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setEstimate(null);
    fetch(`/api/electricity?place=${encodeURIComponent(property.city)}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { estimate: ElectricityEstimate | null } | null) => setEstimate(data?.estimate ?? null))
      .catch(() => setEstimate(null));
    return () => controller.abort();
  }, [property.city]);

  if (!estimate) return null;

  const kind = property.propertyType ?? homeType;
  const showApartment = estimate.apartmentYearKr !== null && kind !== "house" && kind !== "townhouse";
  const showHouse = estimate.houseYearKr !== null && kind !== "apartment";
  if (!showApartment && !showHouse) return null;

  return (
    <div className="rounded-3xl border border-border p-6">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        <Zap className="h-3.5 w-3.5" aria-hidden="true" />
        {t("title")}
      </p>
      <dl className="mt-3 space-y-3 text-[15px] leading-snug">
        {showApartment && estimate.apartmentYearKr !== null && (
          <div>
            <dt className="text-sm text-muted-foreground">{t("apartmentBasis")}</dt>
            <dd className="text-lg font-semibold tabular-nums">{t("perMonth", { amount: perMonth(estimate.apartmentYearKr) })}</dd>
          </div>
        )}
        {showHouse && estimate.houseYearKr !== null && (
          <div>
            <dt className="text-sm text-muted-foreground">{t("houseBasis")}</dt>
            <dd className="text-lg font-semibold tabular-nums">{t("perMonth", { amount: perMonth(estimate.houseYearKr) })}</dd>
          </div>
        )}
      </dl>
      <p className="mt-3 text-sm leading-snug text-muted-foreground">
        {t("note", { municipality: estimate.municipality })}{" "}
        <a href={BOIO_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
          {t("source")}
        </a>
      </p>
    </div>
  );
}
