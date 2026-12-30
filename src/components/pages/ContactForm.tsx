"use client";
import { useState } from "react";
import { validEmail } from "@/lib/validate";
import { Field } from "@/components/ui/controls";
export function ContactForm() {
  const [f, setF] = useState({ name: "", email: "", message: "" }), [e, setE] = useState<Record<string, string>>({}), [s, setS] = useState<"idle" | "busy" | "done" | "fail">("idle");
  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const x: Record<string, string> = {};
    if (!f.name.trim()) x.name = "Enter your name.";
    if (!validEmail(f.email)) x.email = "Enter an email address like name@example.com.";
    if (f.message.trim().length < 10) x.message = "Tell us a little more, in at least 10 characters.";
    setE(x);
    if (Object.keys(x).length) { const el = ev.currentTarget; setTimeout(() => el.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    setS("busy");
    const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) }).catch(() => null);
    setS(r?.ok ? "done" : "fail");
  }
  if (s === "done") return <div role="status"><h2 className="h-section">Thank you, {f.name.split(" ")[0]}.</h2><p className="lede mt-4">Your message passed every check. This is a prototype, so it was not delivered to anyone.</p></div>;
  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <Field label="Name" autoComplete="name" value={f.name} error={e.name} onChange={(x) => setF({ ...f, name: x.target.value })} />
      <Field label="Email" type="email" autoComplete="email" value={f.email} error={e.email} onChange={(x) => setF({ ...f, email: x.target.value })} />
      <div><label htmlFor="msg" className="mb-1.5 block text-sm font-medium">Message</label><textarea id="msg" rows={6} maxLength={4000} className="field py-3" value={f.message} aria-invalid={!!e.message} aria-describedby="msg-m" onChange={(x) => setF({ ...f, message: x.target.value })} /><p id="msg-m" className="mt-1.5 text-sm text-[#a3244a]">{e.message}</p></div>
      {s === "fail" && <p role="alert" className="text-sm text-[#a3244a]">That didn’t go through. Please try again.</p>}
      <button className="btn btn-plum" disabled={s === "busy"}>{s === "busy" ? "Sending" : "Send message"}</button>
    </form>
  );
}
