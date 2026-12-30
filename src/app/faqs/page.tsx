import Link from "next/link";
import { PageHead } from "@/components/pages/bits";
import { Accordion } from "@/components/ui/controls";
export const metadata = { title: "FAQs", description: "Answers about products, delivery, returns and orders.", alternates: { canonical: "/faqs" } };
const groups = [
  { h: "Products", q: [["What order should I use the products in?", "Rosa, Luce, Fiora, then Notte in the evening. Begin with the lightest texture and finish with the richest."], ["Can I use just one?", "Of course. Fiora is the best place to begin."], ["Are the ingredient lists final?", "No. All formulas on this site are illustrative and must be verified by the brand before launch."]] },
  { h: "Delivery and returns", q: [["How long does delivery take?", "Standard delivery takes 3 to 5 business days and express takes 1 to 2."], ["When is delivery free?", "Standard delivery is free on orders over $120, after any discount."], ["Can I return something?", "Unopened products can be returned within 30 days of delivery."]] },
  { h: "Orders", q: [["Will I be charged?", "No. This is a prototype store. Checkout runs in demo or Stripe test mode."], ["How do discount codes work?", "Enter one code at checkout. BLOOM10 takes 10% off, RITUAL15 takes 15% off when all four essentials are in your bag, and GIARDINO makes standard delivery free."], ["Which currency will I pay in?", "Orders are in US dollars. Other currencies are shown at an illustrative rate."]] },
];
export default function Page() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: groups.flatMap((g) => g.q.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))) };
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><PageHead lines={["Questions,", "answered."]} /><div className="wrap space-y-16 pb-24">{groups.map((g, i) => <section key={g.h} className="grid gap-6 md:grid-cols-[1fr_2fr]"><h2 className="h-small">{g.h}</h2><Accordion open={i ? -1 : 0} items={g.q.map(([title, body]) => ({ title, body }))} /></section>)}<p>Still wondering? <Link href="/contact" className="link">Write to us</Link></p></div></>);
}
