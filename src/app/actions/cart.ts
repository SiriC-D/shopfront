"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function addToCart(productId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Upsert: if it's already in the cart, bump the quantity by 1.
  const { data: existing } = await supabase
    .from("cart_items")
    .select("id, quantity")
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("cart_items")
      .update({ quantity: existing.quantity + 1 })
      .eq("id", existing.id);
  } else {
    await supabase
      .from("cart_items")
      .insert({ user_id: user.id, product_id: productId, quantity: 1 });
  }

  revalidatePath("/cart");
}

export async function updateCartQuantity(itemId: string, quantity: number) {
  const supabase = await createClient();

  if (quantity <= 0) {
    await supabase.from("cart_items").delete().eq("id", itemId);
  } else {
    await supabase.from("cart_items").update({ quantity }).eq("id", itemId);
  }

  revalidatePath("/cart");
}

export async function removeFromCart(itemId: string) {
  const supabase = await createClient();
  await supabase.from("cart_items").delete().eq("id", itemId);
  revalidatePath("/cart");
}

export async function checkout() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: items } = await supabase
    .from("cart_items")
    .select("id, quantity, products(id, name, price_cents)")
    .eq("user_id", user.id);

  if (!items || items.length === 0) {
    redirect("/cart");
  }

  type CartRow = {
    quantity: number;
    products: { id: string; name: string; price_cents: number } | null;
  };

  const rows = items as unknown as CartRow[];
  const total = rows.reduce(
    (sum, item) => sum + (item.products?.price_cents ?? 0) * item.quantity,
    0
  );

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({ user_id: user.id, total_cents: total, status: "placed" })
    .select()
    .single();

  if (orderError || !order) {
    throw new Error(orderError?.message ?? "Failed to create order");
  }

  const orderItems = rows
    .filter((item) => item.products)
    .map((item) => ({
      order_id: order.id,
      product_id: item.products!.id,
      product_name: item.products!.name,
      unit_price_cents: item.products!.price_cents,
      quantity: item.quantity,
    }));

  await supabase.from("order_items").insert(orderItems);
  await supabase.from("cart_items").delete().eq("user_id", user.id);

  revalidatePath("/cart");
  revalidatePath("/orders");
  redirect(`/orders/${order.id}`);
}
