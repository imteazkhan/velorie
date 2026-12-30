"use client";
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { validEmail } from "@/lib/validate";
import { EASE } from "@/components/ui/controls";
import { Mark } from "@/components/ui/Mark";
import { Lines, Reveal } from "@/components/ui/Reveal";
import bloom from "@/components/assets/renders/peony-open.webp";
import macro from "@/components/assets/renders/peony-macro.webp";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!validEmail(email)) return setError("Enter an email address like name@example.com.");
    setError(""); setState("busy");
    try {
      const r = await fetch("/api/newsletter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) });
      if (!r.ok) throw new Error();
      setState("done");
    } catch { setState("idle"); setError("That didn't go through. Please try again."); }
  }
  return (
    <section aria-labelledby="news-h" className="relative overflow-hidden bg-petal">
      <Image src={macro} alt="" fill sizes="100vw" className="object-cover opacity-25" />
      <div className="absolute -right-[16%] top-1/2 w-[58%] max-w-[860px] -translate-y-1/2 max-md:-right-1/3 max-md:top-0 max-md:w-[85%] max-md:-translate-y-1/3"><Image src={bloom} alt="" sizes="50vw" className="float-b w-full" /></div>
      <div className="wrap relative py-28 md:py-44">
        <div className="max-w-[620px] max-md:pt-24">
          <Lines id="news-h" className="h-section" lines={["Good things", "are blooming."]} />
          <Reveal as="p" delay={150} className="lede mt-6 max-w-[44ch]">Discover new rituals, exclusive collections, and moments of beauty, delivered to your inbox.</Reveal>
          <div className="mt-9 min-h-[112px]">
            <AnimatePresence mode="wait">
              {state === "done" ? (
                <motion.div key="ok" role="status" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="flex items-start gap-4">
                  <motion.span initial={{ rotate: -160, scale: 0.3 }} animate={{ rotate: 0, scale: 1 }} transition={{ duration: 1.1, ease: EASE }} className="text-plum"><Mark className="size-11" /></motion.span>
                  <div><p className="h-small">Thank you. Your address looks good.</p><p className="mt-1 text-sm">This is a prototype, so nothing is stored and no email will be sent.</p></div>
                </motion.div>
              ) : (
                <motion.form key="f" noValidate onSubmit={submit} exit={{ opacity: 0, y: -10 }}>
                  <div className="flex max-sm:flex-col">
                    <label htmlFor="news-email" className="sr-only">Email address</label>
                    <input id="news-email" type="email" autoComplete="email" placeholder="Email address" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} aria-invalid={!!error} aria-describedby="news-err" className="field flex-1" />
                    <button className="btn btn-plum min-h-[54px]" disabled={state === "busy"}>{state === "busy" ? "Subscribing" : "Subscribe"}</button>
                  </div>
                  <p id="news-err" role="alert" className="mt-2 min-h-6 text-sm font-medium text-[#8f1c3e]">{error}</p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
