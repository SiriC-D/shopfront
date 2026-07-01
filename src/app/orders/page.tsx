import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPrice, type Order } from "@/lib/types";

export default async function OrdersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-2xl font-bold">Your orders</h1>

      {!orders || orders.length === 0 ? (
        <p className="mt-8 text-white/60">You haven&apos;t placed any orders yet.</p>
      ) : (
        <div className="mt-8 space-y-4">
          {(orders as Order[]).map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-5 hover:border-brand-400"
            >
              <div>
                <p className="font-medium">Order #{order.id.slice(0, 8)}</p>
                <p className="text-sm text-white/50">
                  {new Date(order.created_at).toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatPrice(order.total_cents)}</p>
                <p className="text-xs capitalize text-white/50">{order.status}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
