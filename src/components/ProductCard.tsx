import Link from "next/link";
import Image from "next/image";
import { formatPrice, type Product } from "@/lib/types";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="group block overflow-hidden rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-white/[0.015] shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-xl"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-white/5">
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <p className="text-xs uppercase tracking-wide text-zinc-500">
          {product.category}
        </p>
        <h3 className="mt-1 font-medium text-zinc-100">{product.name}</h3>
        <p className="mt-2 font-semibold text-emerald-400">
          {formatPrice(product.price_cents)}
        </p>
      </div>
    </Link>
  );
}
