import Image from "next/image";
import loggia from "@/components/assets/renders/story-loggia.webp";
import bud from "@/components/assets/photos/o6.png";
import { ButtonLink } from "@/components/ui/controls";
import { Parallax } from "@/components/ui/Parallax";
import { Lines, Masked, Reveal } from "@/components/ui/Reveal";

export function BrandStory() {
  return (
    <section aria-labelledby="story-h" className="overflow-hidden bg-ivory pb-24 md:pb-40">
      <div className="relative h-[72svh] min-h-[440px] overflow-hidden md:h-[104svh]">
        <Parallax className="absolute inset-x-0 -inset-y-[12%]" amount={7}><Image src={loggia} alt="A sunlit loggia of blush plaster arches, with a giant peony on a plinth beside a jar of cream" fill quality={88} sizes="100vw" className="object-cover object-[72%_50%]" /></Parallax>
      </div>
      <div className="wrap relative grid gap-12 md:grid-cols-12">
        <div className="relative z-10 -mt-24 bg-ivory pr-6 pt-10 before:absolute before:inset-y-0 before:right-full before:w-screen before:bg-ivory md:col-span-7 md:-mt-52 md:pr-16 md:pt-20">
          <Lines id="story-h" className="text-[clamp(3rem,6.6vw,6.5rem)] leading-[0.94]" lines={["Where nature", "meets artistry."]} />
          <Reveal as="p" delay={160} className="lede mt-8 max-w-[54ch] md:ml-[18%]">VELORIÉ is a celebration of beauty in its most delicate form. Inspired by the elegance of blooming gardens and the timeless art of self-care, we believe skincare should be more than a routine. It should be a moment of quiet luxury.</Reveal>
          <Reveal delay={260} className="mt-9 md:ml-[18%]"><ButtonLink href="/our-story" tone="line">The VELORIÉ Story</ButtonLink></Reveal>
        </div>
        <div className="md:col-span-4 md:col-start-9 md:pt-20"><Masked className="arch mx-auto aspect-[3/4] w-[78%] md:w-full"><Image src={bud} alt="A pink peony about to open" fill quality={88} sizes="(max-width:768px) 78vw, 32vw" className="!relative h-full w-full object-cover object-[52%_50%]" /></Masked></div>
      </div>
    </section>
  );
}
