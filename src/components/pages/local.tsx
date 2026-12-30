"use client";
/** Pages whose content lives in this browser: bag, wishlist, orders and account. */
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { delivery, totals } from "@/lib/catalog";
import { formatDate } from "@/lib/journal";
import { useMoney } from "@/lib/money";
import { byId } from "@/lib/products";
import { useHydrated, useLines, useShop, type Order } from "@/lib/store";
import { validEmail } from "@/lib/validate";
import { AddButton, EASE, Field } from "@/components/ui/controls";
import { Thumb } from "@/components/ui/ProductShot";
import { ProductCard } from "@/components/shop/ProductCard";
import { BagLine, ShippingProgress } from "@/components/layout/Overlays";
import { DiscountForm, TotalRows } from "@/components/checkout/Summary";
import bloom from "@/components/assets/renders/bloom-reveal.webp";
import half from "@/components/assets/renders/peony-half.webp";

const Shell = ({ title, children }: { title: string; children: ReactNode }) => <div className="wrap min-h-[80svh] pb-28 pt-36 md:pt-48"><h1 className="h-page">{title}</h1>{children}</div>;
function Empty({ text, href = "/shop", cta = "Explore the Collection" }: { text: string; href?: string; cta?: string }) {
  return <div className="mt-6 grid items-center gap-8 md:grid-cols-2"><div><p className="lede max-w-[40ch]">{text}</p><Link href={href} className="btn btn-plum mt-8">{cta}</Link></div><Image src={half} alt="" sizes="40vw" className="mx-auto w-full max-w-md" /></div>;
}

export function BagPage() {
  const lines = useLines(), ready = useHydrated(), code = useShop((s) => s.code);
  return (
    <Shell title="Your bag">
      {!ready ? null : !lines.length ? <Empty text="Nothing here yet. Begin with one small luxury, and the rest of the ritual can follow." /> : (
        <div className="mt-10 grid gap-x-20 gap-y-10 lg:grid-cols-[1.5fr_1fr]">
          <ul className="line-t"><AnimatePresence initial={false}>{lines.map((l) => <BagLine key={l.id} {...l} />)}</AnimatePresence></ul>
          <div className="self-start bg-ivory p-6 md:p-9 lg:sticky lg:top-28"><ShippingProgress subtotal={totals(lines).subtotal} /><div className="my-7"><DiscountForm lines={lines} /></div><TotalRows lines={lines} method="standard" code={code} /><Link href="/checkout" className="btn btn-plum mt-6 w-full">Proceed to Checkout</Link><Link href="/shop" className="mt-2 flex min-h-11 items-center justify-center text-sm font-medium text-plum">Continue Shopping</Link></div>
        </div>
      )}
    </Shell>
  );
}

export function WishlistPage() {
  const ids = useShop((s) => s.wishlist), ready = useHydrated();
  return (
    <Shell title="Wishlist">
      {!ready ? null : !ids.length ? <Empty text="Tap the heart on anything you would like to come back to. It will wait for you here." /> : (
        <><AddButton id={ids} tone="line" className="mt-6">Add everything to bag</AddButton><ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-12 md:gap-x-6 lg:grid-cols-4"><AnimatePresence mode="popLayout">{ids.map((id) => <motion.li layout key={id} exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: 0.5, ease: EASE }}><ProductCard product={byId(id)!} headingLevel="h2" /></motion.li>)}</AnimatePresence></ul></>
      )}
    </Shell>
  );
}

function OrderLines({ order }: { order: Order }) {
  const money = useMoney();
  return (
    <div>
      <ul>{order.lines.map((l) => { const p = byId(l.id); return p && <li key={l.id} className="line-b flex items-center gap-4 py-3"><Thumb product={p} className="h-20 w-16" sizes="64px" /><span className="flex-1"><span className="block font-display text-xl leading-tight">{p.name}</span><span className="quiet text-sm">Quantity {l.qty}</span></span><span className="tabular-nums">{money(p.price * l.qty)}</span></li>; })}</ul>
      <dl className="mt-4 space-y-1.5 tabular-nums"><div className="flex justify-between"><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>{order.discount > 0 && <div className="flex justify-between"><dt>Discount, {order.code}</dt><dd>−{money(order.discount)}</dd></div>}<div className="flex justify-between"><dt>{delivery[order.delivery].name}</dt><dd>{order.shipping ? money(order.shipping) : "Free"}</dd></div><div className="line-t flex items-baseline justify-between pt-3"><dt>Total</dt><dd className="font-display text-3xl">{money(order.total)}</dd></div></dl>
    </div>
  );
}

export function ConfirmationPage() {
  const n = useSearchParams().get("order"), orders = useShop((s) => s.orders), ready = useHydrated();
  if (!ready) return <div className="min-h-[80svh]" />;
  const o = orders.find((x) => x.number === n);
  if (!o) return <Shell title="Order not found"><Empty text="We can't find that order in this browser. Prototype orders are only kept on the device that placed them." href="/track-order" cta="Track an order" /></Shell>;
  return (
    <div className="wrap grid gap-x-16 gap-y-10 pb-28 pt-32 md:pt-44 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <h1 className="h-page">Thank you, {o.address.firstName}.</h1>
        <p className="lede mt-6 max-w-[46ch]">Your order <strong className="font-semibold">{o.number}</strong> is confirmed.</p>
        <p className="mt-4 max-w-[52ch] bg-petal px-5 py-4 text-[15px]">{o.mode === "stripe-test" ? "Paid through Stripe test mode, so no money has moved." : "This is a demonstration order. Nothing has been charged."} No products will ship and no email will be sent.</p>
        <motion.div initial={{ opacity: 0, scale: 0.85, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.5, ease: EASE }}><Image src={bloom} alt="A peony in full bloom with a jar of Fiora Silk Cream" priority sizes="(max-width:1024px) 90vw, 46vw" className="mx-auto mt-4 w-full max-w-xl" /></motion.div>
      </div>
      <div className="self-start bg-ivory p-6 md:p-10"><h2 className="h-small mb-4">Order {o.number}</h2><OrderLines order={o} /><dl className="mt-8 grid gap-5 text-[15px] sm:grid-cols-2"><div><dt className="font-semibold">Shipping to</dt><dd className="quiet">{o.address.firstName} {o.address.lastName}<br />{o.address.address}{o.address.apartment && `, ${o.address.apartment}`}<br />{o.address.city}, {o.address.postal}<br />{o.address.country}</dd></div><div><dt className="font-semibold">Payment</dt><dd className="quiet">{o.payment}</dd></div></dl><div className="mt-8 flex flex-wrap gap-3"><Link href={`/track-order?order=${o.number}`} className="btn btn-plum">Track Order</Link><Link href="/shop" className="btn btn-line">Continue Shopping</Link></div></div>
    </div>
  );
}

const STAGES = ["Order received", "Prepared by hand", "On its way", "Delivered"];
export function TrackPage() {
  const q = useSearchParams().get("order") ?? "", orders = useShop((s) => s.orders), ready = useHydrated();
  const [num, setNum] = useState(q), [email, setEmail] = useState(""), [found, setFound] = useState(q), [err, setErr] = useState("");
  const o = ready ? orders.find((x) => x.number === found) : undefined;
  const days = o ? (Date.now() - new Date(o.placedAt).getTime()) / 864e5 : 0;
  const at = o ? (days >= (o.delivery === "express" ? 2 : 5) ? 3 : days >= 2 ? 2 : days >= 1 ? 1 : 0) : 0;
  return (
    <Shell title="Track your order">
      <div className="mt-10 grid gap-x-20 gap-y-12 lg:grid-cols-[1fr_1.3fr]">
        <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); const n = num.trim().toUpperCase(); const hit = orders.find((x) => x.number === n && x.email.toLowerCase() === email.trim().toLowerCase()); setFound(hit ? n : ""); setErr(hit ? "" : "No order matches those details in this browser. Check the number and the email used at checkout."); }}>
          <Field label="Order number" placeholder="VL-XXXXXXX" value={num} onChange={(e) => setNum(e.target.value)} autoComplete="off" />
          <Field label="Email used at checkout" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <p role="alert" className="text-sm text-[#a3244a]">{err}</p><button className="btn btn-plum">Find my order</button>
          <p className="quiet max-w-[44ch] pt-3 text-sm">In this prototype, orders are kept on the device that placed them and progress is simulated from the order date.</p>
        </form>
        {o && (
          <section aria-live="polite" className="bg-ivory p-6 md:p-10"><h2 className="h-small">Order {o.number}</h2><p className="quiet text-sm">Placed {formatDate(o.placedAt)}</p>
            <ol className="my-8">{STAGES.map((s, i) => <li key={s} aria-current={i === at ? "step" : undefined} className="relative flex gap-4 pb-7 last:pb-0"><span className={`z-10 grid size-7 place-items-center rounded-full ${i <= at ? "bg-plum text-ivory" : "bg-petal"}`}>{i <= at && <Check size={14} />}</span>{i < 3 && <span aria-hidden className={`absolute bottom-0 left-[13.5px] top-7 w-px ${i < at ? "bg-plum" : "bg-petal"}`} />}<span className={i === at ? "font-semibold" : ""}>{s}</span></li>)}</ol><OrderLines order={o} /></section>
        )}
      </div>
    </Shell>
  );
}

export function AccountPage() {
  const { profile, orders, address, wishlist, setProfile, setAddress } = useShop(), ready = useHydrated(), money = useMoney();
  const [f, setF] = useState({ name: "", email: "" }), [errs, setErrs] = useState<{ name?: string; email?: string }>({});
  if (!ready) return <Shell title="Your account"><span /></Shell>;
  if (!profile) return (
    <Shell title="Your account">
      <div className="mt-8 grid gap-12 lg:grid-cols-2"><form noValidate className="max-w-md space-y-4" onSubmit={(e) => { e.preventDefault(); const x = { ...(f.name.trim() ? {} : { name: "Enter your name." }), ...(validEmail(f.email) ? {} : { email: "Enter an email address like name@example.com." }) }; setErrs(x); if (!Object.keys(x).length) setProfile({ name: f.name.trim(), email: f.email.trim() }); }}>
        <p className="lede">Create a profile on this device to keep your orders, details and wishlist together.</p>
        <Field label="Name" autoComplete="name" value={f.name} error={errs.name} onChange={(e) => setF({ ...f, name: e.target.value })} /><Field label="Email" type="email" autoComplete="email" value={f.email} error={errs.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <button className="btn btn-plum">Create profile</button><p className="quiet text-sm">There is no password because nothing leaves this browser. Real sign-in would be added before launch.</p></form>
        <Image src={half} alt="" sizes="40vw" className="mx-auto w-full max-w-md max-lg:hidden" /></div>
    </Shell>
  );
  return (
    <Shell title={`Welcome, ${profile.name.split(" ")[0]}`}>
      <div className="mt-12 grid gap-x-20 gap-y-14 lg:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="ord"><h2 id="ord" className="h-small mb-4">Orders</h2>
          {!orders.length ? <p className="quiet line-t pt-5">No orders yet. <Link href="/shop" className="link">Explore the Collection</Link></p> : <ul className="line-b">{orders.map((o) => <li key={o.number}><Link href={`/track-order?order=${o.number}`} className="line-t flex flex-wrap items-center gap-x-6 gap-y-2 py-5 hover:text-plum"><span className="flex">{o.lines.map((l) => { const p = byId(l.id); return p && <Thumb key={l.id} product={p} className="h-16 w-12" sizes="48px" />; })}</span><span className="flex-1"><span className="block font-medium">{o.number}</span><span className="quiet text-sm">{formatDate(o.placedAt)}</span></span><span className="tabular-nums">{money(o.total)}</span></Link></li>)}</ul>}
        </section>
        <div className="space-y-10">
          <section><h2 className="h-small mb-3">Details</h2><p>{profile.name}<br />{profile.email}</p><button type="button" className="link mt-3" onClick={() => { setF(profile); setProfile(null); }}>Edit profile</button></section>
          <section><h2 className="h-small mb-3">Saved address</h2>{address ? <><p>{address.address}<br />{address.city}, {address.postal}<br />{address.country}</p><button type="button" className="link mt-3" onClick={() => setAddress(null)}>Remove address</button></> : <p className="quiet">Your address will be saved here after your first order.</p>}</section>
          <section><h2 className="h-small mb-3">Wishlist</h2><Link href="/wishlist" className="link">{wishlist.length} saved {wishlist.length === 1 ? "item" : "items"}</Link></section>
        </div>
      </div>
    </Shell>
  );
}
