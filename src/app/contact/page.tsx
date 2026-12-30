import Image from "next/image";
import Link from "next/link";
import arch from "@/components/assets/renders/story-arch.webp";
import { ContactForm } from "@/components/pages/ContactForm";
import { PageHead } from "@/components/pages/bits";
import { site } from "@/lib/site";
export const metadata = { title: "Contact Us", description: "Questions about a product, an order or your ritual.", alternates: { canonical: "/contact" } };
export default function Page() {
  return (<><PageHead lines={["Write to us"]} intro="Questions about a product, an order or your ritual are all welcome." />
    <div className="wrap grid gap-16 pb-32 lg:grid-cols-[1.2fr_1fr]"><div className="max-w-xl"><ContactForm /><p className="mt-10">You may also find your answer in the <Link href="/faqs" className="link">FAQs</Link>, or write to {site.email}.</p></div><div className="arch overflow-hidden max-lg:hidden"><Image src={arch} alt="Rosa Velvet Essence and a peony beneath a plaster arch" sizes="40vw" className="h-full w-full object-cover" /></div></div></>);
}
