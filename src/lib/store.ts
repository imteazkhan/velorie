"use client";
import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { catalog, MAX_QTY, type DeliveryId, type Line } from "./catalog";

const known = (id: string) => catalog.some((p) => p.id === id);
const clamp = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.round(n) || 1));

export type Address = { firstName: string; lastName: string; address: string; apartment: string; city: string; region: string; postal: string; country: string };
export type Order = {
  number: string; placedAt: string; email: string; lines: Line[]; address: Address; delivery: DeliveryId; payment: string;
  subtotal: number; discount: number; shipping: number; total: number; code: string | null; mode: "demo" | "stripe-test";
};
export type Profile = { name: string; email: string };

type Shop = {
  lines: Line[]; wishlist: string[]; code: string | null; orders: Order[]; profile: Profile | null; address: Address | null; currency: string;
  add: (id: string, qty?: number) => void; setQty: (id: string, qty: number) => void; remove: (id: string) => void; clear: () => void;
  toggleWish: (id: string) => void; setCode: (c: string | null) => void; addOrder: (o: Order) => void;
  setProfile: (p: Profile | null) => void; setAddress: (a: Address | null) => void; setCurrency: (c: string) => void;
};

export const useShop = create<Shop>()(
  persist(
    (set) => ({
      lines: [], wishlist: [], code: null, orders: [], profile: null, address: null, currency: "USD",
      add: (id, qty = 1) => set((s) => {
        if (!known(id)) return s;
        const has = s.lines.find((l) => l.id === id);
        return { lines: has ? s.lines.map((l) => (l.id === id ? { ...l, qty: clamp(l.qty + qty) } : l)) : [...s.lines, { id, qty: clamp(qty) }] };
      }),
      setQty: (id, qty) => set((s) => ({ lines: s.lines.map((l) => (l.id === id ? { ...l, qty: clamp(qty) } : l)) })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [], code: null }),
      toggleWish: (id) => set((s) => ({ wishlist: s.wishlist.includes(id) ? s.wishlist.filter((w) => w !== id) : [...s.wishlist, id] })),
      setCode: (code) => set({ code }),
      addOrder: (o) => set((s) => ({ orders: [o, ...s.orders.filter((x) => x.number !== o.number)] })),
      setProfile: (profile) => set({ profile }),
      setAddress: (address) => set({ address }),
      setCurrency: (currency) => set({ currency }),
    }),
    {
      name: "velorie-shop", version: 1, storage: createJSONStorage(() => localStorage),
      merge: (saved, current) => {
        const s = (saved ?? {}) as Partial<Shop>;
        // Drop anything a stale or edited storage entry might contain.
        const lines = Array.isArray(s.lines) ? s.lines.filter((l) => l && known(l.id)).map((l) => ({ id: l.id, qty: clamp(l.qty) })) : [];
        return { ...current, ...s, lines, wishlist: Array.isArray(s.wishlist) ? s.wishlist.filter(known) : [], orders: Array.isArray(s.orders) ? s.orders : [] };
      },
    },
  ),
);

/** False on the server and during hydration, so persisted state never causes a mismatch. */
export function useHydrated() {
  return useSyncExternalStore(() => () => {}, () => true, () => false);
}
export function useLines() {
  const lines = useShop((s) => s.lines);
  return useHydrated() ? lines : EMPTY;
}
const EMPTY: Line[] = [];

/* ---------- transient interface state ---------- */
type Flight = { key: number; id: string; from: { x: number; y: number; w: number; h: number } };
type UI = {
  bag: boolean; menu: boolean; search: boolean; quick: string | null; flights: Flight[]; say: string;
  set: (p: Partial<Pick<UI, "bag" | "menu" | "search" | "quick">>) => void;
  fly: (f: Omit<Flight, "key">) => void; land: (key: number) => void; announce: (s: string) => void;
};
let n = 0;
export const useUI = create<UI>((set) => ({
  bag: false, menu: false, search: false, quick: null, flights: [], say: "",
  set: (p) => set(p),
  fly: (f) => set((s) => ({ flights: [...s.flights, { ...f, key: ++n }] })),
  land: (key) => set((s) => ({ flights: s.flights.filter((f) => f.key !== key) })),
  announce: (say) => set({ say }),
}));

/** Adds to the bag, sends the thumbnail flying to the bag icon, then opens the drawer. */
export function addToBag(ids: string | string[], qty = 1, from?: Element | null) {
  const list = Array.isArray(ids) ? ids : [ids];
  const { add } = useShop.getState();
  const ui = useUI.getState();
  list.forEach((id) => add(id, qty));
  const names = list.map((id) => catalog.find((p) => p.id === id)?.name).join(", ");
  ui.announce(`${names} added to your bag`);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const r = from?.getBoundingClientRect();
  if (r && r.width && !reduce) list.forEach((id, i) => setTimeout(() => ui.fly({ id, from: { x: r.x, y: r.y, w: r.width, h: r.height } }), i * 110));
  setTimeout(() => ui.set({ bag: true, quick: null }), r && !reduce ? 850 + list.length * 60 : 0);
}
