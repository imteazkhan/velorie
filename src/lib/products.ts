import type { StaticImageData } from "next/image";
import fioraFront from "@/components/assets/renders/fiora-front.webp";
import fioraTurn from "@/components/assets/renders/fiora-turn.webp";
import fioraOpen from "@/components/assets/renders/fiora-open.webp";
import luceFront from "@/components/assets/renders/luce-front.webp";
import luceTurn from "@/components/assets/renders/luce-turn.webp";
import notteFront from "@/components/assets/renders/notte-front.webp";
import notteTurn from "@/components/assets/renders/notte-turn.webp";
import notteOpen from "@/components/assets/renders/notte-open.webp";
import rosaFront from "@/components/assets/renders/rosa-front.webp";
import rosaTurn from "@/components/assets/renders/rosa-turn.webp";
import cream from "@/components/assets/renders/cream.webp";
import storyArch from "@/components/assets/renders/story-arch.webp";
import macro from "@/components/assets/renders/peony-macro.webp";
import creamPhoto from "@/components/assets/photos/o5.png";
import serumPhoto from "@/components/assets/photos/o3.png";
import { catalog, type ProductId } from "./catalog";

export type GalleryImage = { src: StaticImageData; alt: string; cutout?: boolean };
export type Review = { name: string; rating: number; title: string; text: string };

type Media = { image: StaticImageData; hover: StaticImageData; gallery: GalleryImage[] };

const media: Record<ProductId, Media> = {
  fiora: {
    image: fioraFront, hover: fioraOpen,
    gallery: [
      { src: fioraFront, alt: "Fiora Silk Cream in a frosted blush jar with a deep plum lid", cutout: true },
      { src: fioraOpen, alt: "Fiora jar open, the plum lid resting beside it", cutout: true },
      { src: cream, alt: "Close view of the swirled cream inside the jar" },
      { src: creamPhoto, alt: "An open jar of white cream surrounded by pink peonies" },
      { src: fioraTurn, alt: "Fiora jar turned to show the glass wall", cutout: true },
    ],
  },
  luce: {
    image: luceFront, hover: luceTurn,
    gallery: [
      { src: luceFront, alt: "Luce Radiance Serum in a pink glass dropper bottle", cutout: true },
      { src: luceTurn, alt: "Luce bottle seen from a raised angle", cutout: true },
      { src: serumPhoto, alt: "A pink serum bottle resting on pale peony petals" },
      { src: macro, alt: "Peony petals in close view" },
    ],
  },
  notte: {
    image: notteFront, hover: notteOpen,
    gallery: [
      { src: notteFront, alt: "Notte Recovery Balm in a compact mauve glass jar with a domed plum lid", cutout: true },
      { src: notteOpen, alt: "Notte jar open, showing the balm", cutout: true },
      { src: notteTurn, alt: "Notte jar turned to the side", cutout: true },
      { src: macro, alt: "Peony petals in close view" },
    ],
  },
  rosa: {
    image: rosaFront, hover: rosaTurn,
    gallery: [
      { src: rosaFront, alt: "Rosa Velvet Essence in a tall blush bottle with a plum cap", cutout: true },
      { src: rosaTurn, alt: "Rosa bottle seen from a raised angle", cutout: true },
      { src: storyArch, alt: "Rosa Velvet Essence beside a peony under a plaster arch" },
      { src: macro, alt: "Peony petals in close view" },
    ],
  },
};

export type Product = (typeof catalog)[number] & Media;
export const products: Product[] = catalog.map((p) => ({ ...p, ...media[p.id] }));
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const byId = (id: string) => products.find((p) => p.id === id);
