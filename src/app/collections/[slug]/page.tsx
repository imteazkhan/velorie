import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { collections } from "@/lib/catalog";
import { PageHead } from "@/components/pages/bits";
import { ShopGrid } from "@/components/shop/ShopGrid";
import { AddButton } from "@/components/ui/controls";
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => collections.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params, c = collections.find((x) => x.slug === slug);
  return { title: c?.name, description: c?.intro, alternates: { canonical: `/collections/${slug}` } };
}
export default async function Page({ params }: P) {
  const { slug } = await params, c = collections.find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <>
      <PageHead lines={[c.name]} intro={c.intro}>{c.slug === "rituals" && <AddButton id={c.ids} className="mt-8">Add the complete ritual</AddButton>}</PageHead>
      <Suspense><ShopGrid ids={c.ids} filters={false} /></Suspense>
    </>
  );
}
