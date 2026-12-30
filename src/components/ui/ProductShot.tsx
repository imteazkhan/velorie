import Image from "next/image";
import type { Product } from "@/lib/products";

/** Small bag, search and order thumbnail: cut-out on a petal ground. */
export function Thumb({ product, className = "", sizes = "120px" }: { product: Product; className?: string; sizes?: string }) {
  return (
    <div className={`relative overflow-hidden bg-petal ${className}`}>
      <Image src={product.image} alt="" fill sizes={sizes} className="object-contain p-[9%]" />
    </div>
  );
}
