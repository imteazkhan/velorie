"use client";
import { useCallback } from "react";
import { useHydrated, useShop } from "./store";

/** Illustrative fixed rates for display only. Every order is charged in USD. */
export const currencies: Record<string, { label: string; rate: number; locale: string }> = {
  USD: { label: "USD $", rate: 1, locale: "en-US" },
  EUR: { label: "EUR €", rate: 0.92, locale: "en-IE" },
  GBP: { label: "GBP £", rate: 0.79, locale: "en-GB" },
};

export const usd = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

export function useMoney() {
  const code = useShop((s) => s.currency);
  const cur = useHydrated() && currencies[code] ? code : "USD";
  return useCallback((cents: number) => {
    const c = currencies[cur];
    return new Intl.NumberFormat(c.locale, { style: "currency", currency: cur }).format((cents * c.rate) / 100);
  }, [cur]);
}
