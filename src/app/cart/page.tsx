import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { formatPrice, type CartItem } from "@/lib/types";
import { updateCartQuantity, removeFromCart, checkout } from "@/app/actions/cart";

export default async function CartPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: items } = await supabase
    .from("cart_items")
    .select("id, user_id, product_id, quantity, products(*)")
    .eq("user_id", user!.id);

  const cartItems = (items ?? []) as unknown as CartItem[];
  const total = cartItems.reduce(
    (sum, item) => sum + item.products.price_cents * item.quantity,
    0
  );

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-2xl font-bold">Your cart</h1>

      {cartItems.length === 0 ? (
        <div className="mt-10">
          <p className="text-white/60">Your cart is empty.</p>
          <Link href="/" className="mt-4 inline-block text-brand-400 underline">
            Browse products
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-white/5">
                  <Image
                    src={item.products.image_url}
                    alt={item.products.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{item.products.name}</p>
                  <p className="text-sm text-white/50">
                    {formatPrice(item.products.price_cents)} each
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <form
                    action={updateCartQuantity.bind(
                      null,
                      item.id,
                      item.quantity - 1
                    )}
                  >
                    <button
                      type="submit"
                      className="h-8 w-8 rounded-lg border border-white/20 hover:border-white/40"
                    >
                      −
                    </button>
                  </form>
                  <span className="w-6 text-center">{item.quantity}</span>
                  <form
                    action={updateCartQuantity.bind(
                      null,
                      item.id,
                      item.quantity + 1
                    )}
                  >
                    <button
                      type="submit"
                      className="h-8 w-8 rounded-lg border border-white/20 hover:border-white/40"
                    >
                      +
                    </button>
                  </form>
                </div>

                <p className="w-20 text-right font-medium">
                  {formatPrice(item.products.price_cents * item.quantity)}
                </p>

                <form action={removeFromCart.bind(null, item.id)}>
                  <button
                    type="submit"
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                </form>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
            <p className="text-lg font-semibold">
              Total: {formatPrice(total)}
            </p>
            <form action={checkout}>
              <button
                type="submit"
                className="rounded-lg bg-brand-500 px-6 py-2.5 font-medium text-black hover:bg-brand-600"
              >
                Checkout
              </button>
            </form>
          </div>
        </>
      )}
    </main>
  );
}
