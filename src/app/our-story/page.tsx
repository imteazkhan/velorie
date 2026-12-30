import Image from "next/image";
import arch from "@/components/assets/renders/story-arch.webp";
import loggia from "@/components/assets/renders/story-loggia.webp";
import macro from "@/components/assets/renders/peony-macro.webp";
import bud from "@/components/assets/photos/o6.png";
import { ButtonLink } from "@/components/ui/controls";
import { Parallax } from "@/components/ui/Parallax";
import { Lines, Masked, Reveal } from "@/components/ui/Reveal";
export const metadata = { title: "Our Story", description: "Inspired by Italian gardens and the timeless art of self-care.", alternates: { canonical: "/our-story" } };
export default function Page() {
  return (
    <>
      <header className="pt-32 md:pt-44">
        <div className="wrap mb-10 md:mb-14"><Lines as="h1" className="h-page" lines={["Where nature", "meets artistry."]} /></div>
        <Image src={loggia} alt="A sunlit loggia of blush plaster arches with a giant peony" priority quality={88} sizes="100vw" className="h-[60svh] w-full object-cover object-[72%_60%] md:h-[92svh]" />
      </header>
      <section className="wrap grid gap-12 py-24 md:grid-cols-12 md:py-40">
        <Reveal as="p" className="font-display text-[clamp(1.8rem,3.4vw,3.2rem)] leading-[1.15] tracking-[-0.015em] md:col-span-9">VELORIÉ is a celebration of beauty in its most delicate form. Inspired by the elegance of blooming gardens and the timeless art of self-care, we believe skincare should be more than a routine. It should be a moment of quiet luxury.</Reveal>
      </section>
      <section className="wrap grid items-end gap-x-10 gap-y-12 pb-24 md:grid-cols-12 md:pb-40">
        <div className="md:col-span-5"><Masked className="arch aspect-[3/4]"><Image src={arch} alt="Rosa Velvet Essence and a peony beneath an arch" quality={88} sizes="(max-width:768px) 100vw, 42vw" className="h-full w-full object-cover" /></Masked></div>
        <div className="md:col-span-5 md:col-start-8 md:pb-16"><Lines className="h-section" lines={["A garden,", "seen through arches."]} /><Reveal as="p" delay={120} className="lede mt-6">Our world was drawn from Italian loggias: rooms with one side open to the garden, where the light arrives softened by plaster. Our blush is that wall in shade. Our plum is the shadow behind it.</Reveal></div>
      </section>
      <section className="grid bg-petal lg:grid-cols-2">
        <div className="flex items-center px-5 py-20 sm:px-10 lg:pl-[clamp(3rem,8vw,9rem)]"><div className="max-w-lg"><Lines className="h-section" lines={["Less, made", "beautifully."]} /><Reveal as="p" delay={120} className="lede mt-6">Four products, one order, two minutes. We would rather you finish a jar and miss it than own ten you never open. Each bottle is thick glass with a weighted base, designed to be kept.</Reveal><Reveal delay={200} className="mt-9"><ButtonLink href="/shop">Explore the Collection</ButtonLink></Reveal></div></div>
        <div className="relative min-h-[90vw] overflow-hidden lg:min-h-[90svh]"><Parallax className="absolute inset-x-0 -inset-y-[14%]" amount={8}><Image src={macro} alt="Ruffled pink peony petals in close view" fill quality={88} sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" /></Parallax></div>
      </section>
      <section className="wrap grid items-center gap-10 py-24 md:grid-cols-12 md:py-40">
        <div className="md:col-span-6"><Lines className="h-section" lines={["The art", "of blooming."]} /><Reveal as="p" delay={120} className="lede mt-6 max-w-[44ch]">A peony takes its time. It stays closed for weeks, and then gives everything at once. We think there is a kind of confidence in that.</Reveal><Reveal delay={200} className="mt-8"><ButtonLink href="/ingredients" tone="line">Meet the ingredients</ButtonLink></Reveal></div>
        <div className="md:col-span-5 md:col-start-8"><Masked className="aspect-[4/3.4]"><Image src={bud} alt="A pink peony bud beginning to open" quality={88} sizes="(max-width:768px) 100vw, 42vw" className="h-full w-full object-cover" /></Masked></div>
      </section>
    </>
  );
}
