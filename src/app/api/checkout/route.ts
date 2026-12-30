import Stripe from "stripe";
import { catalog, delivery, MAX_QTY, totals, type DeliveryId, type Line } from "@/lib/catalog";
import { validEmail } from "@/lib/validate";

/** Creates a PaymentIntent. Prices always come from the server catalog, never from the browser. */
export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key?.startsWith("sk_test_")) return Response.json({ error: "Stripe test mode is not configured" }, { status: 501 });
  const b = await req.json().catch(() => null);
  const lines: Line[] = Array.isArray(b?.lines) ? b.lines : [];
  const valid = lines.length > 0 && lines.length <= catalog.length && new Set(lines.map((l) => l?.id)).size === lines.length &&
    lines.every((l) => l && catalog.some((p) => p.id === l.id) && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= MAX_QTY);
  if (!valid || !validEmail(b.email) || typeof b.delivery !== "string" || !Object.hasOwn(delivery, b.delivery)) return Response.json({ error: "Invalid order" }, { status: 422 });
  const t = totals(lines, b.delivery as DeliveryId, typeof b.code === "string" ? b.code : null);
  try {
    const intent = await new Stripe(key).paymentIntents.create({
      amount: t.total, currency: "usd", allowed_payment_method_types: ["card"],
      metadata: { items: lines.map((l) => `${l.id}x${l.qty}`).join(","), delivery: b.delivery, code: t.code ?? "" },
    });
    return Response.json({ clientSecret: intent.client_secret, total: t.total });
  } catch (e) {
    console.error("Stripe PaymentIntent failed:", e instanceof Error ? e.message : e);
    return Response.json({ error: "Payment could not be started" }, { status: 502 });
  }
}
