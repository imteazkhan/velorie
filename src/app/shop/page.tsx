import { Suspense } from "react";
import Image from "next/image";
import ensemble from "@/components/assets/renders/ensemble.webp";
import { ShopGrid } from "@/components/shop/ShopGrid";
import { Lines } from "@/components/ui/Reveal";
export const metadata = { title: "Shop All", description: "Cream, serum, balm and essence: the four VELORIÉ essentials.", alternates: { canonical: "/shop" } };
export default function Page() {
  return (
    <>
      <header className="mb-12 pt-32 md:pt-44">
        <div className="wrap mb-10"><Lines as="h1" className="h-page" lines={["The collection"]} /></div>
        <Image src={ensemble} alt="The four VELORIÉ products on blush plinths with peonies" priority quality={88} sizes="100vw" className="h-[46svh] w-full object-cover object-[50%_62%] md:h-[78svh]" />
      </header>
      <Suspense><ShopGrid /></Suspense>
    </>
  );
}
