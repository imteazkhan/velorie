import { Checkout } from "@/components/checkout/Checkout";
export const metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";
export default function Page() {
  const pk = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, ok = pk?.startsWith("pk_test_") && pk !== "pk_test_..." && process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_");
  return <Checkout stripeKey={ok ? pk! : null} />;
}
