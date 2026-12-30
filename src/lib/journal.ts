import type { StaticImageData } from "next/image";
import peonyPhoto from "@/components/assets/photos/o6.png";
import creamPhoto from "@/components/assets/photos/o5.png";
import spoonPhoto from "@/components/assets/photos/o1.png";
import loggia from "@/components/assets/renders/story-loggia.webp";
import type { ProductId } from "./catalog";

export type Post = { slug: string; title: string; topic: string; date: string; excerpt: string; image: StaticImageData; alt: string; body: { h?: string; p: string }[]; product: ProductId };

export const posts: Post[] = [
  {
    slug: "the-week-the-peonies-open", title: "The week the peonies open", topic: "Garden", date: "2026-11-28", image: peonyPhoto, alt: "A single pink peony bud beginning to open", product: "fiora",
    excerpt: "A peony waits all year for about seven days. We think there is something to learn from that.",
    body: [
      { p: "A peony bud is tight as a fist. For weeks nothing seems to happen, and then, one warm morning, the outer petals loosen and the whole flower follows." },
      { h: "Outer petals first", p: "The broad guard petals fall open before the ruffled heart does. It is an unhurried order, and it became the shape of our own unveiling: the flower on our home page opens in exactly that sequence." },
      { h: "Cut them early", p: "If you grow peonies, cut them when the bud feels like a soft marshmallow. Keep them somewhere cool, and they will open for you indoors, at their own pace." },
      { h: "A ritual of attention", p: "Skincare can work the same way. Two minutes, the same order, every day. The pleasure is in noticing." },
    ],
  },
  {
    slug: "how-to-layer-without-hurry", title: "How to layer without hurry", topic: "Ritual", date: "2026-12-09", image: creamPhoto, alt: "An open jar of cream surrounded by pink peonies", product: "luce",
    excerpt: "Thin before thick, damp before dry, and a breath between each step.",
    body: [
      { p: "Layering sounds technical. It is really just one rule: begin with the lightest texture and end with the richest." },
      { h: "Start with water", p: "Pat Rosa Velvet Essence onto freshly cleansed skin. Don't wait for it to dry completely. A slightly damp face helps the next layer spread." },
      { h: "Then light", p: "Half a dropper of Luce is plenty. Press rather than rub, and give it the length of one slow breath." },
      { h: "Finish with cream", p: "Fiora in the morning. Notte in the evening. Warm either between your fingertips first, and the texture will soften." },
    ],
  },
  {
    slug: "a-loggia-in-the-afternoon", title: "A loggia in the afternoon", topic: "Atmosphere", date: "2026-12-18", image: loggia, alt: "Sunlit plaster arches with a giant pink peony on a plinth", product: "rosa",
    excerpt: "Plaster, shade and one long line of arches: the imaginary place where VELORIÉ was drawn.",
    body: [
      { p: "Before there was a jar, there was a drawing of a room without a front wall. A loggia: arches on one side, a garden on the other, light moving slowly across the floor." },
      { h: "Colour from shade", p: "Our blush is the colour pink plaster turns when the sun has moved off it. Our plum is the deep end of the same shadow." },
      { h: "Glass that holds light", p: "The thick base of each bottle is there for the same reason as an arch. It frames the light and lets it through." },
    ],
  },
  {
    slug: "the-case-for-a-small-spoon", title: "The case for a small spoon", topic: "Objects", date: "2026-12-22", image: spoonPhoto, alt: "A jar of cream with a golden lid shaped like a flower and a small spoon", product: "notte",
    excerpt: "A tiny tool that slows the hand, and keeps the jar as lovely as the day you opened it.",
    body: [
      { p: "We like objects that change the pace of a room. A small spoon beside a jar of cream is one of them." },
      { h: "It measures", p: "A spoon gives you the same small amount each time, which is usually less than your fingers would take." },
      { h: "It keeps things clean", p: "Lifting cream with a clean, dry spoon keeps water out of the jar. Rinse it, dry it, and lay it back beside the lid." },
    ],
  },
];
export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
export const formatDate = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
