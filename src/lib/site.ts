/** Everything a brand manager would want to change lives here. */
export const site = {
  name: "VELORIÉ",
  tagline: "The Art of Blooming.",
  description: "Italian-inspired botanical skincare. Four essentials for one beautiful daily ritual.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  // Placeholder address on a reserved domain; replace before launch.
  email: "care@velorie.example",
  // Platform home pages until the brand accounts exist.
  social: { instagram: "https://www.instagram.com/", pinterest: "https://www.pinterest.com/", tiktok: "https://www.tiktok.com/" },
};

export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/our-story", label: "Our Story" },
  { href: "/ingredients", label: "Ingredients" },
];

export const footerNav = [
  { title: "Shop", links: [["All Products", "/shop"], ["Moisturizers", "/collections/moisturizers"], ["Serums", "/collections/serums"], ["Night Care", "/collections/night-care"], ["Skincare Rituals", "/collections/rituals"]] },
  { title: "Discover", links: [["Our Story", "/our-story"], ["Ingredients", "/ingredients"], ["Journal", "/journal"]] },
  { title: "Customer Care", links: [["Contact Us", "/contact"], ["Shipping and Returns", "/shipping-returns"], ["FAQs", "/faqs"], ["Track Order", "/track-order"]] },
] as const;
