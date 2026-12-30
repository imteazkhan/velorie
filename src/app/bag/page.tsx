import { Suspense } from "react";
import { BagPage } from "@/components/pages/local";
export const metadata = { title: "Shopping Bag", robots: { index: false } };
export default function Page() { return <Suspense><BagPage /></Suspense>; }
