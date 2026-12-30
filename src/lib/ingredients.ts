import type { StaticImageData } from "next/image";
import peony from "@/components/assets/photos/o6.png";
import rose from "@/components/assets/renders/rose.webp";
import squalane from "@/components/assets/renders/squalane.webp";
import hyaluronic from "@/components/assets/renders/hyaluronic.webp";
import type { ProductId } from "./catalog";

export type Ingredient = { id: string; name: string; latin: string; line: string; detail: string; feel: string; image: StaticImageData; alt: string; found: ProductId[] };
export const ingredients: Ingredient[] = [
  { id: "peony", name: "Pink Peony", latin: "Paeonia lactiflora", line: "The flower that started everything.", detail: "Peony has been grown in gardens for centuries. We use an extract of root and flower as the signature of every formula.", feel: "Soft, green, faintly sweet", image: peony, alt: "A pink peony bud on a curved stem", found: ["fiora", "luce", "notte", "rosa"] },
  { id: "rose", name: "Rose", latin: "Rosa damascena", line: "Petals, water and patience.", detail: "Rose flower water is what remains when petals are gently distilled. It gives Rosa its fresh first touch.", feel: "Cool, watery, floral", image: rose, alt: "The layered heart of a deep pink rose", found: ["rosa", "fiora"] },
  { id: "squalane", name: "Squalane", latin: "Plant-derived", line: "A weightless kind of richness.", detail: "A light, stable oil that can be made from olives. It gives our creams slip without a heavy film.", feel: "Silky, light, dry to the touch", image: squalane, alt: "Golden droplets of oil on a blush surface", found: ["fiora", "luce", "notte"] },
  { id: "hyaluronic", name: "Hyaluronic Acid", latin: "Sodium hyaluronate", line: "Water, held in place.", detail: "A molecule known for holding on to water. In our formulas it lends a plump, dewy feel to each layer.", feel: "Dewy, cushioned, clear", image: hyaluronic, alt: "Clear water droplets on a mauve surface", found: ["luce", "rosa", "fiora"] },
];
export const INGREDIENT_NOTE = "Ingredient descriptions are illustrative and await verification by the brand.";
