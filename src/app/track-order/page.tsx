import { Suspense } from "react";
import { TrackPage } from "@/components/pages/local";
export const metadata = { title: "Track Order", robots: { index: false } };
export default function Page() { return <Suspense><TrackPage /></Suspense>; }
