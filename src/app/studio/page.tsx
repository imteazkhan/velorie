import { notFound } from "next/navigation";
import { Studio } from "@/components/three/Studio";

export const metadata = { robots: { index: false, follow: false } };

/** Development-only photo studio used by `npm run render:stills`. */
export default async function StudioPage({ searchParams }: { searchParams: Promise<{ shot?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { shot = "fiora-front" } = await searchParams;
  return <Studio shot={shot} />;
}
