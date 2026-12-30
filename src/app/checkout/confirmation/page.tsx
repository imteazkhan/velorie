import { Suspense } from "react";
import { ConfirmationPage } from "@/components/pages/local";
export const metadata = { title: "Order Confirmation", robots: { index: false } };
export default function Page() { return <Suspense><ConfirmationPage /></Suspense>; }
