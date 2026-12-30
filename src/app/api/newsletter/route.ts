import { validEmail } from "@/lib/validate";
/** Validates only. Connect an email provider here before launch. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  return validEmail(b?.email) ? Response.json({ ok: true, demo: true }) : Response.json({ error: "Invalid email address" }, { status: 422 });
}
