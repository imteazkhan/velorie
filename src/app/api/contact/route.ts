import { validEmail } from "@/lib/validate";
/** Validates only. Connect a help desk or mail service here before launch. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const ok = validEmail(b?.email) && typeof b.name === "string" && b.name.trim() && typeof b.message === "string" && b.message.trim().length >= 10 && b.message.length <= 4000;
  return ok ? Response.json({ ok: true, demo: true }) : Response.json({ error: "Check the form and try again" }, { status: 422 });
}
