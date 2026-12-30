import Image from "next/image";
import Link from "next/link";
import bud from "@/components/assets/renders/peony-bud.webp";
export const metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <div className="wrap grid min-h-svh items-center gap-6 overflow-hidden pt-28 md:grid-cols-2">
      <div className="pb-10"><p className="text-plum">Error 404</p><h1 className="h-page mt-3">This one hasn’t bloomed.</h1><p className="lede mt-6 max-w-[40ch]">The page you were looking for has moved, or never opened.</p><div className="mt-8 flex flex-wrap items-center gap-6"><Link href="/" className="btn btn-plum">Return home</Link><Link href="/shop" className="link">Explore the Collection</Link></div></div>
      <Image src={bud} alt="A closed peony bud" priority sizes="(max-width:768px) 80vw, 45vw" className="mx-auto max-h-[80svh] w-auto object-contain" />
    </div>
  );
}
