import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (category) {
    query = query.eq("category", category);
  }

  const { data: products } = await query;
  const { data: allProducts } = await supabase
    .from("products")
    .select("category");

  const categories = Array.from(
    new Set((allProducts ?? []).map((p) => p.category))
  );

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold">Shop</h1>
        <p className="mt-2 text-white/60">
          A small storefront built with Next.js, Supabase auth, and Postgres.
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <CategoryPill href="/" label="All" active={!category} />
        {categories.map((c) => (
          <CategoryPill key={c} href={`/?category=${c}`} label={c} active={category === c} />
        ))}
      </div>

      {!products || products.length === 0 ? (
        <p className="text-white/60">No products found.</p>
      ) : (
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {(products as Product[]).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}

function CategoryPill({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <a
      href={href}
      className={`rounded-full border px-4 py-1.5 text-sm capitalize transition ${
        active
          ? "border-brand-400 bg-brand-500/20 text-brand-400"
          : "border-white/10 text-white/60 hover:border-white/30"
      }`}
    >
      {label}
    </a>
  );
}
