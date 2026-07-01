import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatPrice, type OrderItem } from "@/lib/types";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .single();

  if (!order) notFound();

  const { data: items } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", id);

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link href="/orders" className="text-sm text-white/50 hover:text-white">
        ← Back to orders
      </Link>

      <div className="mt-6 rounded-xl border border-brand-400/30 bg-brand-500/10 p-6">
        <p className="text-sm text-brand-400">Order placed</p>
        <h1 className="mt-1 text-2xl font-bold">
          #{order.id.slice(0, 8)}
        </h1>
        <p className="mt-1 text-sm text-white/60">
          {new Date(order.created_at).toLocaleString()}
        </p>
      </div>

      <div className="mt-8 space-y-3">
        {(items as OrderItem[] | null)?.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] p-4 text-sm"
          >
            <div>
              <p className="font-medium">{item.product_name}</p>
              <p className="text-white/50">
                Qty {item.quantity} × {formatPrice(item.unit_price_cents)}
              </p>
            </div>
            <p className="font-medium">
              {formatPrice(item.unit_price_cents * item.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-between border-t border-white/10 pt-6 text-lg font-semibold">
        <span>Total</span>
        <span>{formatPrice(order.total_cents)}</span>
      </div>
    </main>
  );
}
