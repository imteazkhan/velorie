import { Suspense } from "react";
import { WishlistPage } from "@/components/pages/local";
export const metadata = { title: "Wishlist", robots: { index: false } };
export default function Page() { return <Suspense><WishlistPage /></Suspense>; }
