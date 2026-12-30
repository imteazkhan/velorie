import { Suspense } from "react";
import { AccountPage } from "@/components/pages/local";
export const metadata = { title: "Your Account", robots: { index: false } };
export default function Page() { return <Suspense><AccountPage /></Suspense>; }
