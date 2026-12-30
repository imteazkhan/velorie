"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { loadStripe, type Stripe, type StripeCardNumberElement } from "@stripe/stripe-js";
import { CardCvcElement, CardExpiryElement, CardNumberElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { delivery, totals, type DeliveryId } from "@/lib/catalog";
import { useMoney } from "@/lib/money";
import { useHydrated, useLines, useShop, type Address, type Order } from "@/lib/store";
import { validEmail } from "@/lib/validate";
import { EASE, Field } from "@/components/ui/controls";
import { Mark } from "@/components/ui/Mark";
import { PayCard } from "./PayCard";
import { Summary } from "./Summary";

const STEPS = ["Information", "Shipping", "Payment", "Confirmation"];
const COUNTRIES = ["United States", "Canada", "United Kingdom", "Italy", "France", "Germany", "Spain", "Netherlands", "Australia", "Bangladesh"];
const blank: Address = { firstName: "", lastName: "", address: "", apartment: "", city: "", region: "", postal: "", country: "United States" };
type Errs = Record<string, string>;

function checkAddress(a: Address, pre: string): Errs {
  const e: Errs = {};
  const need: [keyof Address, string][] = [["firstName", "Enter a first name."], ["lastName", "Enter a last name."], ["address", "Enter a street address."], ["city", "Enter a city."], ["postal", "Enter a postal code."]];
  need.forEach(([k, m]) => { if (!a[k].trim()) e[pre + k] = m; });
  if (a.country === "United States" && a.postal.trim() && !/^\d{5}(-\d{4})?$/.test(a.postal.trim())) e[`${pre}postal`] = "US ZIP codes have five digits, such as 10001.";
  return e;
}

function AddressFields({ value, onChange, errs, pre, group }: { value: Address; onChange: (a: Address) => void; errs: Errs; pre: string; group: "shipping" | "billing" }) {
  const f = (k: keyof Address, label: string, ac: string, className = "") => <Field label={label} name={pre + k} autoComplete={`${group} ${ac}`} value={value[k]} onChange={(e) => onChange({ ...value, [k]: e.target.value })} error={errs[pre + k]} className={className} />;
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-4">
      {f("firstName", "First name", "given-name")}{f("lastName", "Last name", "family-name")}
      {f("address", "Address", "address-line1", "col-span-2")}{f("apartment", "Apartment or suite (optional)", "address-line2", "col-span-2")}
      {f("city", "City", "address-level2")}{f("region", "State or region (optional)", "address-level1")}
      {f("postal", "Postal code", "postal-code")}
      <div><label htmlFor={`${pre}country`} className="mb-1.5 block text-sm font-medium">Country</label><select id={`${pre}country`} autoComplete={`${group} country-name`} value={value.country} onChange={(e) => onChange({ ...value, country: e.target.value })} className="field">{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select></div>
    </div>
  );
}

type PayProps = { total: number; email: string; name: string; busy: boolean; setBusy: (b: boolean) => void; createIntent: () => Promise<string>; onPaid: (payment: string, mode: Order["mode"]) => void; onBack: () => void };

function MethodPicker({ method, set }: { method: "card" | "transfer"; set: (m: "card" | "transfer") => void }) {
  return (
    <fieldset className="mt-8"><legend className="mb-2 text-sm font-medium">Payment method</legend>
      <div className="grid grid-cols-2">{(["card", "transfer"] as const).map((m) => (
        <label key={m} className={`relative flex min-h-14 cursor-pointer items-center justify-center text-[15px] font-medium transition-colors duration-500 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-plum ${method === m ? "bg-plum text-ivory" : "bg-petal text-plum"}`}><input type="radio" name="method" className="sr-only" checked={method === m} onChange={() => set(m)} />{m === "card" ? "Card" : "Bank transfer"}</label>
      ))}</div>
    </fieldset>
  );
}
function PayFooter({ total, busy, onBack, error }: { total: number; busy: boolean; onBack: () => void; error: string }) {
  const money = useMoney();
  return (<><p role="alert" className="mt-4 min-h-6 text-sm font-medium text-[#a3244a]">{error}</p><div className="mt-2 flex flex-wrap-reverse items-center justify-between gap-4"><button type="button" onClick={onBack} disabled={busy} className="link">Back to shipping</button><button className="btn btn-plum max-sm:w-full" disabled={busy}>{busy ? "Placing your order" : <>Place Order, {money(total)}</>}</button></div></>);
}
const TransferNote = () => <p className="mt-6 bg-blush p-5 text-[15px]">We would hold your order for three days and email the transfer details. In this prototype no email is sent and nothing is owed.</p>;

/** Runs with no keys. Only the published test number is accepted, and nothing typed here leaves the page. */
function DemoPayment(p: PayProps) {
  const [method, setMethod] = useState<"card" | "transfer">("card");
  const [c, setC] = useState({ number: "", name: p.name, exp: "", cvc: "" });
  const [flip, setFlip] = useState(false), [errs, setErrs] = useState<Errs>({});
  const digits = c.number.replace(/\D/g, "");
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (method === "card") {
      const x: Errs = {};
      if (digits !== "4242424242424242") x.number = "This demo only accepts the test number 4242 4242 4242 4242.";
      if (!c.name.trim()) x.name = "Enter the name on the card.";
      const m = c.exp.match(/^(\d{2}) \/ (\d{2})$/);
      if (!m || +m[1] < 1 || +m[1] > 12 || new Date(2000 + +m[2], +m[1], 1) <= new Date()) x.exp = "Use a future date, such as 12 / 30.";
      if (!/^\d{3,4}$/.test(c.cvc)) x.cvc = "Enter any 3 digits.";
      setErrs(x);
      if (Object.keys(x).length) { const f = e.currentTarget; setTimeout(() => f.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    }
    p.setBusy(true);
    setTimeout(() => p.onPaid(method === "card" ? "Test card ending 4242" : "Bank transfer (demo)", "demo"), 1300);
  }
  return (
    <form noValidate onSubmit={submit}>
      <PayCard method={method} flipped={flip && method === "card"} last4={digits.length >= 16 ? digits.slice(-4) : ""} name={c.name} expiry={c.exp} cvcLength={c.cvc.length} />
      <MethodPicker method={method} set={setMethod} />
      {method === "transfer" ? <TransferNote /> : (
        <div className="mt-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 bg-blush px-4 py-3 text-sm"><span className="max-w-[38ch]">Demo checkout. Please don’t enter a real card.</span><button type="button" className="min-h-9 font-medium text-plum underline underline-offset-4" onClick={() => { setC({ number: "4242 4242 4242 4242", name: c.name || "Test Customer", exp: "12 / 30", cvc: "123" }); setErrs({}); }}>Fill in the test card</button></div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-4">
            <Field className="col-span-2" label="Test card number" inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" value={c.number} error={errs.number} onChange={(e) => setC({ ...c, number: e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})(?=.)/g, "$1 ") })} />
            <Field className="col-span-2" label="Name on card" autoComplete="off" value={c.name} error={errs.name} onChange={(e) => setC({ ...c, name: e.target.value.slice(0, 40) })} />
            <Field label="Expiry" inputMode="numeric" autoComplete="off" placeholder="MM / YY" value={c.exp} error={errs.exp} onChange={(e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 4); setC({ ...c, exp: d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d }); }} />
            <Field label="Security code" inputMode="numeric" autoComplete="off" placeholder="123" value={c.cvc} error={errs.cvc} onFocus={() => setFlip(true)} onBlur={() => setFlip(false)} onChange={(e) => setC({ ...c, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} />
          </div>
        </div>
      )}
      <PayFooter total={p.total} busy={p.busy} onBack={p.onBack} error="" />
    </form>
  );
}

const elementStyle = { style: { base: { fontSize: "16px", color: "#291b2b", "::placeholder": { color: "#75657a" } }, invalid: { color: "#a3244a" } } };
/** Card fields are Stripe iframes, so card data never touches this application. */
function StripePayment(p: PayProps) {
  const stripe = useStripe(), elements = useElements();
  const [method, setMethod] = useState<"card" | "transfer">("card");
  const [flip, setFlip] = useState(false), [error, setError] = useState(""), [name, setName] = useState(p.name);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (method === "transfer") { p.setBusy(true); return p.onPaid("Bank transfer (demo)", "demo"); }
    const card = elements?.getElement(CardNumberElement) as StripeCardNumberElement | null;
    if (!stripe || !card) return setError("The payment form is still loading. Try again in a moment.");
    p.setBusy(true);
    try {
      const r = await stripe.confirmCardPayment(await p.createIntent(), { payment_method: { card, billing_details: { name, email: p.email } } });
      if (r.error) throw new Error(r.error.message);
      if (r.paymentIntent?.status !== "succeeded") throw new Error("The payment was not completed.");
      p.onPaid("Card (Stripe test mode)", "stripe-test");
    } catch (x) { p.setBusy(false); setError(x instanceof Error ? x.message : "The payment didn't go through. Please try again."); }
  }
  const wrap = "field flex items-center [&>div]:w-full";
  return (
    <form noValidate onSubmit={submit}>
      <PayCard method={method} flipped={flip && method === "card"} last4="" name={name} expiry="" cvcLength={3} />
      <MethodPicker method={method} set={setMethod} />
      {method === "transfer" ? <TransferNote /> : (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4 text-sm">
          <p className="col-span-2 bg-blush px-4 py-3">Stripe test mode. Use 4242 4242 4242 4242 with any future date.</p>
          <div className="col-span-2"><span className="mb-1.5 block font-medium">Card number</span><div className={wrap}><CardNumberElement options={elementStyle} /></div></div>
          <Field className="col-span-2" label="Name on card" autoComplete="cc-name" value={name} onChange={(e) => setName(e.target.value)} />
          <div><span className="mb-1.5 block font-medium">Expiry</span><div className={wrap}><CardExpiryElement options={elementStyle} /></div></div>
          <div><span className="mb-1.5 block font-medium">Security code</span><div className={wrap}><CardCvcElement options={elementStyle} onFocus={() => setFlip(true)} onBlur={() => setFlip(false)} /></div></div>
        </div>
      )}
      <PayFooter total={p.total} busy={p.busy} onBack={p.onBack} error={error} />
    </form>
  );
}

export function Checkout({ stripeKey }: { stripeKey: string | null }) {
  const lines = useLines(), ready = useHydrated(), router = useRouter(), money = useMoney();
  const code = useShop((s) => s.code), saved = useShop((s) => s.address), profile = useShop((s) => s.profile);
  const [step, setStep] = useState(0), [dir, setDir] = useState(1);
  const [email, setEmail] = useState(""), [ship, setShip] = useState(blank), [same, setSame] = useState(true), [bill, setBill] = useState(blank);
  const [method, setMethod] = useState<DeliveryId>("standard"), [errs, setErrs] = useState<Errs>({}), [busy, setBusy] = useState(false), [placed, setPlaced] = useState(false);
  const head = useRef<HTMLHeadingElement>(null), box = useRef<HTMLDivElement>(null);
  const stripe = useMemo<Promise<Stripe | null> | null>(() => (stripeKey ? loadStripe(stripeKey) : null), [stripeKey]);
  const t = totals(lines, method, code);

  // Prefill once from this device's saved details.
  useEffect(() => { if (!ready) return; if (saved) setShip(saved); if (profile) setEmail(profile.email); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  function go(n: number) {
    setDir(n > step ? 1 : -1); setStep(n);
    setTimeout(() => { head.current?.focus({ preventScroll: true }); const y = box.current!.getBoundingClientRect().top; if (y < 0) window.scrollTo({ top: scrollY + y - 110, behavior: "instant" }); }, 60);
  }
  function info(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const x = { ...(validEmail(email) ? {} : { email: "Enter an email address like name@example.com." }), ...checkAddress(ship, "s-"), ...(same ? {} : checkAddress(bill, "b-")) } as Errs;
    setErrs(x);
    if (Object.keys(x).length) { const f = e.currentTarget; setTimeout(() => f.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    go(1);
  }
  async function createIntent() {
    const r = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lines, delivery: method, code, email }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error ?? "Payment could not be started. Please try again.");
    return j.clientSecret as string;
  }
  function paid(payment: string, mode: Order["mode"]) {
    const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    const number = `VL-${[...crypto.getRandomValues(new Uint8Array(7))].map((b) => abc[b % abc.length]).join("")}`;
    const s = useShop.getState();
    setPlaced(true);
    s.addOrder({ number, placedAt: new Date().toISOString(), email: email.trim(), lines, address: ship, delivery: method, payment, mode, ...t });
    s.setAddress(ship);
    router.push(`/checkout/confirmation?order=${number}`);
    setTimeout(() => s.clear(), 400);
  }

  if (!ready || placed) return <div role="status" className="grid min-h-[80svh] place-items-center text-plum"><Mark className="size-12 animate-spin [animation-duration:5s]" /><span className="sr-only">{placed ? "Order placed" : "Loading checkout"}</span></div>;
  if (!lines.length) return <div className="wrap min-h-[70svh] pb-24 pt-44"><h1 className="h-section">Your bag is empty</h1><p className="lede mt-4">Add something lovely, then come back to check out.</p><Link href="/shop" className="btn btn-plum mt-8">Explore the Collection</Link></div>;

  const pay: PayProps = { total: t.total, email, name: `${ship.firstName} ${ship.lastName}`.trim(), busy, setBusy, createIntent, onPaid: paid, onBack: () => go(1) };
  return (
    <div className="bg-petal pb-20 pt-24 md:pb-32 md:pt-32">
      <h1 className="sr-only">Checkout</h1>
      <div className="wrap !max-w-[1340px] max-md:!px-0">
        <div ref={box} className="grid bg-ivory shadow-[0_50px_110px_-60px_rgb(112_59_100/0.6)] lg:grid-cols-[0.82fr_1fr]">
          <aside aria-label="Order summary" className="bg-[#fbf3f3] p-5 sm:p-10 xl:p-14">
            <details className="group lg:hidden"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between"><span className="font-medium text-plum underline underline-offset-4 group-open:hidden">Show order summary</span><span className="hidden font-medium text-plum underline underline-offset-4 group-open:inline">Hide order summary</span><span className="font-display text-2xl">{money(t.total)}</span></summary><div className="pt-6"><Summary lines={lines} method={method} /></div></details>
            <div className="max-lg:hidden lg:sticky lg:top-28"><h2 className="h-small mb-7">Your order</h2><Summary lines={lines} method={method} /></div>
          </aside>
          <div className="overflow-hidden p-5 py-9 sm:p-10 xl:p-14">
            <ol className="mb-10 flex justify-between gap-2 text-[13px] sm:text-sm" aria-label="Checkout steps">{STEPS.map((s, i) => <li key={s} aria-current={step === i ? "step" : undefined} className="flex-1"><span className="block h-[2px] bg-petal"><motion.span className="block h-full origin-left bg-plum" initial={false} animate={{ scaleX: step >= i ? 1 : 0 }} transition={{ duration: 0.8, ease: EASE }} /></span>{i < step ? <button type="button" disabled={busy} onClick={() => go(i)} className="min-h-10 text-plum underline underline-offset-4">{s}</button> : <span className={`flex min-h-10 items-center ${step === i ? "font-semibold" : "quiet"}`}>{s}</span>}</li>)}</ol>
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div key={step} custom={dir} variants={{ in: (d: number) => ({ x: d * 70, opacity: 0 }), on: { x: 0, opacity: 1 }, out: (d: number) => ({ x: d * -50, opacity: 0, transition: { duration: 0.22 } }) }} initial="in" animate="on" exit="out" transition={{ duration: 0.6, ease: EASE }}>
                {step === 0 && (
                  <form noValidate onSubmit={info}>
                    <h2 ref={head} tabIndex={-1} className="h-small mb-6 outline-none">Contact information</h2>
                    <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errs.email} />
                    <h2 className="h-small mb-6 mt-10">Shipping address</h2>
                    <AddressFields value={ship} onChange={setShip} errs={errs} pre="s-" group="shipping" />
                    <h2 className="h-small mb-4 mt-10">Billing address</h2>
                    <label className="flex min-h-11 cursor-pointer items-center gap-3"><input type="checkbox" checked={same} onChange={(e) => setSame(e.target.checked)} className="size-5 accent-[#703b64]" />Same as shipping address</label>
                    {!same && <div className="mt-4"><AddressFields value={bill} onChange={setBill} errs={errs} pre="b-" group="billing" /></div>}
                    <div className="mt-9 flex flex-wrap-reverse items-center justify-between gap-4"><Link href="/bag" className="link">Back to bag</Link><button className="btn btn-plum max-sm:w-full">Continue to Shipping</button></div>
                  </form>
                )}
                {step === 1 && (
                  <form onSubmit={(e) => { e.preventDefault(); go(2); }}>
                    <h2 ref={head} tabIndex={-1} className="h-small mb-6 outline-none">Delivery method</h2>
                    <dl className="line-t line-b mb-8 text-[15px]"><div className="flex gap-4 py-3"><dt className="quiet w-20">Contact</dt><dd className="min-w-0 break-words">{email}</dd></div><div className="line-t flex gap-4 py-3"><dt className="quiet w-20">Ship to</dt><dd>{ship.address}, {ship.city}, {ship.postal}, {ship.country}</dd></div></dl>
                    <fieldset><legend className="sr-only">Delivery method</legend>{(Object.keys(delivery) as DeliveryId[]).map((k) => { const price = totals(lines, k, code).shipping; return (
                      <label key={k} className={`mb-2 flex min-h-[76px] cursor-pointer items-center gap-4 px-5 transition-[background,box-shadow] duration-500 ${method === k ? "bg-blush shadow-[inset_0_0_0_1.5px_var(--color-plum)]" : "shadow-[inset_0_0_0_1px_rgb(112_59_100/0.28)]"}`}><input type="radio" name="delivery" checked={method === k} onChange={() => setMethod(k)} className="size-5 accent-[#703b64]" /><span className="flex-1"><span className="block font-medium">{delivery[k].name}</span><span className="quiet text-sm">{delivery[k].detail}</span></span><span className="tabular-nums">{price ? money(price) : "Free"}</span></label>); })}</fieldset>
                    <div className="mt-9 flex flex-wrap-reverse items-center justify-between gap-4"><button type="button" onClick={() => go(0)} className="link">Back to information</button><button className="btn btn-plum max-sm:w-full">Continue to Payment</button></div>
                  </form>
                )}
                {step === 2 && (<><h2 ref={head} tabIndex={-1} className="h-small mb-6 outline-none">Payment</h2>{stripe ? <Elements stripe={stripe}><StripePayment {...pay} /></Elements> : <DemoPayment {...pay} />}</>)}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
