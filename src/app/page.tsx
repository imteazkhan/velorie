import type { Metadata } from "next";
import { site } from "@/lib/site";
import { Hero } from "@/components/home/Hero";
import { Collection } from "@/components/home/Collection";
import { FioraStory } from "@/components/home/FioraStory";
import { Botanicals } from "@/components/home/Botanicals";
import { BrandStory } from "@/components/home/BrandStory";
import { Ritual } from "@/components/home/Ritual";
import { Testimonials } from "@/components/home/Testimonials";
import { Newsletter } from "@/components/layout/Newsletter";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const ld = { "@context": "https://schema.org", "@type": "Organization", name: site.name, url: site.url, slogan: site.tagline };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Hero /><Collection /><FioraStory /><Botanicals /><BrandStory /><Ritual /><Testimonials /><Newsletter />
    </>
  );
}
