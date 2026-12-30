"use client";
import { useEffect, useRef } from "react";

/** Focus trap, Escape to close, scroll lock and focus return for overlays. */
export function useDialog<T extends HTMLElement>(open: boolean, close: () => void) {
  const ref = useRef<T>(null);
  const cb = useRef(close);
  useEffect(() => { cb.current = close; });
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const gap = innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (gap) document.body.style.paddingRight = `${gap}px`;
    dispatchEvent(new CustomEvent("velorie:lock", { detail: true }));
    const t = setTimeout(() => { const p = ref.current; (p?.querySelector<HTMLElement>("[data-autofocus]") ?? p)?.focus({ preventScroll: true }); }, 30);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); cb.current(); return; }
      if (e.key !== "Tab" || !ref.current) return;
      const f = [...ref.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]')].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1], a = document.activeElement;
      if (!ref.current.contains(a) || (e.shiftKey && (a === first || a === ref.current))) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
    };
    addEventListener("keydown", key);
    return () => {
      clearTimeout(t);
      removeEventListener("keydown", key);
      root.style.overflow = "";
      document.body.style.paddingRight = "";
      dispatchEvent(new CustomEvent("velorie:lock", { detail: false }));
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, [open]);
  return ref;
}
