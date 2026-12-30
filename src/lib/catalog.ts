/** Pure product data: safe to import on the server, where it is the only source of prices. */
export type ProductId = "fiora" | "luce" | "notte" | "rosa";
export type CategorySlug = "moisturizers" | "serums" | "night-care" | "essences";

export type CatalogItem = {
  id: ProductId; slug: string; name: string; short: string; category: string; categorySlug: CategorySlug;
  size: string; price: number; description: string; long: string; packaging: string; step: string;
  benefits: string[]; ingredients: string; howTo: string[]; keywords: string; added: string;
};

export const catalog: CatalogItem[] = [
  {
    id: "fiora", slug: "fiora-silk-cream", name: "Fiora Silk Cream", short: "Fiora", category: "Moisturizer", categorySlug: "moisturizers",
    size: "50 ml", price: 6800, added: "2026-09-01", step: "Hydrate",
    description: "A silky daily moisturizing cream for a soft, hydrated appearance.",
    long: "Fiora begins as a dense, whipped swirl and melts to a light veil. It is the centre of the VELORIÉ ritual: the cream you reach for every morning, and the one you will notice when it runs out.",
    packaging: "Frosted blush glass jar with deep plum lid",
    benefits: ["Leaves skin feeling soft and comfortable", "Light finish that sits well under makeup", "Scented softly, like a cut peony"],
    ingredients: "Water, squalane, glycerin, shea butter, peony root extract, sodium hyaluronate, rose flower water, tocopherol.",
    howTo: ["Warm a pearl-sized amount between your fingertips.", "Press onto cheeks, forehead and chin, then sweep outward.", "Finish at the neck. Use morning and evening."],
    keywords: "cream moisturizer hydrate jar day peony squalane",
  },
  {
    id: "luce", slug: "luce-radiance-serum", name: "Luce Radiance Serum", short: "Luce", category: "Face Serum", categorySlug: "serums",
    size: "30 ml", price: 8400, added: "2026-10-12", step: "Nourish",
    description: "A lightweight botanical serum designed to support a radiant-looking complexion.",
    long: "Luce means light. A few drops spread thinly, settle quickly and leave a quiet glow, never a shine. Layer it under Fiora when your skin looks tired.",
    packaging: "Elegant pink glass dropper bottle",
    benefits: ["Supports a fresh, radiant look", "Settles in moments, with no residue", "Layers cleanly under cream"],
    ingredients: "Water, glycerin, niacinamide, peony flower extract, sodium hyaluronate, squalane, rosehip seed oil.",
    howTo: ["Draw half a dropper into your palm.", "Press over a clean, slightly damp face.", "Wait a moment, then follow with cream."],
    keywords: "serum radiance glow dropper face light niacinamide",
  },
  {
    id: "notte", slug: "notte-recovery-balm", name: "Notte Recovery Balm", short: "Notte", category: "Night Care", categorySlug: "night-care",
    size: "50 ml", price: 7600, added: "2026-11-20", step: "Restore",
    description: "A rich evening moisturizer for a comforting nighttime skincare ritual.",
    long: "Notte is made for the last quiet minutes of the day. Rich in the jar and supple on the skin, it wraps the face in comfort while the house goes still.",
    packaging: "Compact premium glass jar with a plum-colored lid",
    benefits: ["A rich, cushioned texture", "Leaves skin feeling comforted by morning", "Lovely on dry hands and cuticles too"],
    ingredients: "Squalane, shea butter, sweet almond oil, rose flower wax, glycerin, peony root extract, tocopherol.",
    howTo: ["Scoop a small amount and warm it until it softens.", "Massage in slow, upward circles.", "Leave overnight as the last step."],
    keywords: "balm night evening rich moisturizer recovery sleep",
  },
  {
    id: "rosa", slug: "rosa-velvet-essence", name: "Rosa Velvet Essence", short: "Rosa", category: "Facial Essence", categorySlug: "essences",
    size: "100 ml", price: 5800, added: "2026-08-15", step: "Prepare",
    description: "A delicate facial essence that refreshes and prepares the skin.",
    long: "Rosa is the opening note. A watery essence with a velvet touch, it takes away the feeling of the day and readies skin for whatever comes next.",
    packaging: "Tall blush pink glass bottle",
    benefits: ["Refreshes straight after cleansing", "Helps the next layers glide on", "A light trace of garden rose"],
    ingredients: "Rose flower water, water, glycerin, sodium hyaluronate, peony flower extract, panthenol.",
    howTo: ["Pour a few drops into cupped hands.", "Pat over the face and neck until absorbed.", "Move on to serum while skin is still damp."],
    keywords: "essence toner rose refresh prepare bottle water",
  },
];

export const RITUAL: ProductId[] = ["rosa", "luce", "fiora", "notte"];

export type Collection = { slug: string; name: string; intro: string; ids: ProductId[] };
export const collections: Collection[] = [
  { slug: "rituals", name: "Skincare Rituals", intro: "All four essentials, in the order they are meant to be worn.", ids: RITUAL },
  { slug: "moisturizers", name: "Moisturizers", intro: "Creams with a silken touch, for morning and evening.", ids: ["fiora", "notte"] },
  { slug: "serums", name: "Serums", intro: "Light, concentrated layers for a fresh-looking complexion.", ids: ["luce", "rosa"] },
  { slug: "night-care", name: "Night Care", intro: "Slow textures for the last quiet minutes of the day.", ids: ["notte", "rosa"] },
];

/* ---------- order maths, shared by the bag, the checkout and the API ---------- */
export const FREE_SHIPPING = 12000;
export type DeliveryId = "standard" | "express";
export const delivery: Record<DeliveryId, { name: string; detail: string; price: number }> = {
  standard: { name: "Standard delivery", detail: "3 to 5 business days", price: 800 },
  express: { name: "Express delivery", detail: "1 to 2 business days", price: 1800 },
};
export const discounts: Record<string, { label: string; percent?: number; freeShipping?: boolean; ritual?: boolean }> = {
  BLOOM10: { label: "10% off your order", percent: 10 },
  RITUAL15: { label: "15% off with all four essentials", percent: 15, ritual: true },
  GIARDINO: { label: "Complimentary standard delivery", freeShipping: true },
};
export type Line = { id: string; qty: number };
export const MAX_QTY = 10;

export function checkDiscount(code: string, lines: Line[]): { ok: true; code: string } | { ok: false; message: string } {
  const key = code.trim().toUpperCase();
  const d = Object.hasOwn(discounts, key) ? discounts[key] : undefined;
  if (!key) return { ok: false, message: "Enter a code first." };
  if (!d) return { ok: false, message: "We don't recognise that code. Check the spelling and try again." };
  if (d.ritual && !RITUAL.every((id) => lines.some((l) => l.id === id))) return { ok: false, message: "RITUAL15 needs all four essentials in your bag." };
  return { ok: true, code: key };
}

export function totals(lines: Line[], method: DeliveryId = "standard", code?: string | null) {
  const subtotal = lines.reduce((s, l) => s + (catalog.find((p) => p.id === l.id)?.price ?? 0) * l.qty, 0);
  const valid = code ? checkDiscount(code, lines) : null;
  const d = valid?.ok ? discounts[valid.code] : undefined;
  const discount = d?.percent ? Math.round((subtotal * d.percent) / 100) : 0;
  const free = method === "standard" && (subtotal - discount >= FREE_SHIPPING || !!d?.freeShipping);
  const shipping = subtotal === 0 || free ? 0 : delivery[method].price;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping, code: valid?.ok ? valid.code : null };
}
