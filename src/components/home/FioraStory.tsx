import Image from "next/image";
import photo from "@/components/assets/photos/o5.png";
import p1 from "@/components/assets/renders/petal-1.webp";
import p2 from "@/components/assets/renders/petal-2.webp";
import p3 from "@/components/assets/renders/petal-3.webp";
import { ButtonLink } from "@/components/ui/controls";
import { Parallax } from "@/components/ui/Parallax";
import { Lines, Reveal } from "@/components/ui/Reveal";

const points = ["Silky cream texture", "Daily moisturizing ritual", "Lightweight application", "Elegant botanical inspiration"];
export function FioraStory() {
  return (
    <section aria-labelledby="fiora-h" className="relative grid overflow-hidden bg-petal lg:min-h-[108svh] lg:grid-cols-2">
      <div className="relative min-h-[92vw] overflow-hidden lg:min-h-0">
        <Parallax className="absolute inset-x-0 -inset-y-[14%]" amount={8}><Image src={photo} alt="An open jar of white cream resting among pink peonies" fill quality={88} sizes="(max-width:1024px) 100vw, 50vw" className="object-cover object-[46%_50%]" /></Parallax>
      </div>
      <div className="relative flex items-center">
        <Image src={p1} alt="" sizes="220px" className="float-a absolute -left-[13%] top-[9%] w-[26%] max-lg:hidden" />
        <Image src={p3} alt="" sizes="160px" className="float-b absolute right-[7%] top-[13%] w-[17%] max-lg:hidden" />
        <Image src={p2} alt="" sizes="220px" className="float-c absolute -bottom-[2%] -left-[7%] w-[22%] max-lg:hidden" />
        <div className="relative px-5 py-20 sm:px-10 lg:py-28 lg:pl-[clamp(3rem,8vw,9rem)] lg:pr-16">
          <Lines id="fiora-h" className="h-section" lines={["A little luxury", "for every day."]} />
          <Reveal as="p" delay={150} className="lede mt-7 max-w-[46ch]">A moment of softness. A touch of elegance. Transform your everyday skincare routine into a ritual worth remembering.</Reveal>
          <ul className="mt-10 max-w-md">
            {points.map((t, i) => <Reveal as="li" key={t} delay={200 + i * 80} className="line-t py-3.5 font-display text-[1.45rem] leading-tight">{t}</Reveal>)}
          </ul>
          <Reveal delay={300} className="mt-9"><ButtonLink href="/product/fiora-silk-cream">Discover Fiora</ButtonLink></Reveal>
        </div>
      </div>
    </section>
  );
}
