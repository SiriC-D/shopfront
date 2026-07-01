import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/types";
import { addToCart } from "@/app/actions/cart";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  if (!product) notFound();

  const addToCartWithId = addToCart.bind(null, product.id);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <Link href="/" className="text-sm text-white/50 hover:text-white">
        ← Back to shop
      </Link>

      <div className="mt-6 grid gap-10 sm:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-xl bg-white/5">
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div>
          <p className="text-xs uppercase tracking-wide text-white/40">
            {product.category}
          </p>
          <h1 className="mt-2 text-2xl font-bold">{product.name}</h1>
          <p className="mt-4 text-2xl font-semibold text-brand-400">
            {formatPrice(product.price_cents)}
          </p>
          <p className="mt-6 text-white/70">{product.description}</p>
          <p className="mt-4 text-sm text-white/40">
            {product.stock > 0
              ? `${product.stock} in stock`
              : "Out of stock"}
          </p>

          <form action={addToCartWithId} className="mt-8">
            <button
              type="submit"
              disabled={product.stock <= 0}
              className="rounded-lg bg-brand-500 px-6 py-3 font-medium text-black hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Add to cart
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
