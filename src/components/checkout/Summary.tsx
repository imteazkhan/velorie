"use client";
import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { checkDiscount, discounts, totals, type DeliveryId, type Line } from "@/lib/catalog";
import { useMoney } from "@/lib/money";
import { byId } from "@/lib/products";
import { useHydrated, useShop } from "@/lib/store";
import { EASE, Quantity } from "@/components/ui/controls";
import { Thumb } from "@/components/ui/ProductShot";

export function DiscountForm({ lines }: { lines: Line[] }) {
  const code = useShop((s) => s.code), setCode = useShop((s) => s.setCode);
  const id = useId();
  const [v, setV] = useState(""), [err, setErr] = useState("");
  const ready = useHydrated(), check = code ? checkDiscount(code, lines) : null;
  if (ready && code && check?.ok) return <div className="flex items-center justify-between gap-4 bg-petal px-4 py-3 text-sm" role="status"><span><strong className="font-semibold">{code}</strong> {discounts[code].label}</span><button type="button" className="min-h-9 underline underline-offset-4" onClick={() => setCode(null)}>Remove<span className="sr-only"> code</span></button></div>;
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); const r = checkDiscount(v, lines); if (r.ok) { setCode(r.code); setErr(""); setV(""); } else setErr(r.message); }}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">Discount code</label>
      <div className="flex"><input id={id} value={v} onChange={(e) => { setV(e.target.value); setErr(""); }} autoComplete="off" autoCapitalize="characters" aria-invalid={!!err} aria-describedby={`${id}m`} className="field" /><button className="btn btn-line min-h-[54px]">Apply</button></div>
      <p id={`${id}m`} role="alert" className="mt-1.5 text-sm text-[#a3244a]">{err || (code && check && !check.ok ? check.message : "")}</p>
    </form>
  );
}

export function TotalRows({ lines, method, code }: { lines: Line[]; method: DeliveryId; code: string | null }) {
  const money = useMoney(), t = totals(lines, method, code);
  const row = "flex justify-between gap-4 py-1.5";
  return (
    <dl className="tabular-nums">
      <div className={row}><dt>Subtotal</dt><dd>{money(t.subtotal)}</dd></div>
      {t.discount > 0 && <div className={`${row} text-plum`}><dt>Discount, {t.code}</dt><dd>−{money(t.discount)}</dd></div>}
      <div className={row}><dt>Delivery</dt><dd>{t.shipping ? money(t.shipping) : "Free"}</dd></div>
      <div className="line-t mt-3 flex items-baseline justify-between pt-4"><dt className="text-lg">Total</dt><dd className="font-display text-4xl"><motion.span key={t.total} className="block" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>{money(t.total)}</motion.span></dd></div>
    </dl>
  );
}

export function Summary({ lines, method }: { lines: Line[]; method: DeliveryId }) {
  const code = useShop((s) => s.code), cur = useShop((s) => s.currency), money = useMoney();
  const { setQty, remove } = useShop.getState();
  return (
    <div>
      <ul><AnimatePresence initial={false}>{lines.map((l) => { const p = byId(l.id)!; return (
        <motion.li key={l.id} layout exit={{ opacity: 0, x: -40 }} className="line-b flex gap-4 py-4 first:pt-0">
          <Thumb product={p} className="h-24 w-20 shrink-0" sizes="80px" />
          <div className="min-w-0 flex-1"><div className="flex justify-between gap-3"><span className="font-display text-xl leading-tight">{p.name}</span><span className="tabular-nums">{money(p.price * l.qty)}</span></div><p className="quiet text-sm">{p.size}</p>
            <div className="mt-2 flex items-center justify-between"><Quantity small value={l.qty} onChange={(n) => setQty(l.id, n)} label={p.name} /><button type="button" className="min-h-10 text-sm text-plum underline underline-offset-4" onClick={() => remove(l.id)}>Remove<span className="sr-only"> {p.name}</span></button></div></div>
        </motion.li>); })}</AnimatePresence></ul>
      <div className="mt-6"><DiscountForm lines={lines} /></div>
      <div className="mt-5"><TotalRows lines={lines} method={method} code={code} /></div>
      {cur !== "USD" && <p className="quiet mt-3 text-sm">Converted at an illustrative rate. Orders are charged in US dollars.</p>}
    </div>
  );
}
