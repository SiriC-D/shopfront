"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function assertAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) redirect("/");

  return supabase;
}

export async function createProduct(formData: FormData) {
  const supabase = await assertAdmin();

  const name = String(formData.get("name") ?? "");
  const description = String(formData.get("description") ?? "");
  const priceDollars = parseFloat(String(formData.get("price") ?? "0"));
  const image_url = String(formData.get("image_url") ?? "");
  const category = String(formData.get("category") ?? "general");
  const stock = parseInt(String(formData.get("stock") ?? "0"), 10);

  await supabase.from("products").insert({
    name,
    description,
    price_cents: Math.round(priceDollars * 100),
    image_url,
    category,
    stock,
  });

  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin");
}

export async function updateProduct(productId: string, formData: FormData) {
  const supabase = await assertAdmin();

  const name = String(formData.get("name") ?? "");
  const description = String(formData.get("description") ?? "");
  const priceDollars = parseFloat(String(formData.get("price") ?? "0"));
  const image_url = String(formData.get("image_url") ?? "");
  const category = String(formData.get("category") ?? "general");
  const stock = parseInt(String(formData.get("stock") ?? "0"), 10);

  await supabase
    .from("products")
    .update({
      name,
      description,
      price_cents: Math.round(priceDollars * 100),
      image_url,
      category,
      stock,
    })
    .eq("id", productId);

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath(`/products/${productId}`);
  redirect("/admin");
}

export async function deleteProduct(productId: string) {
  const supabase = await assertAdmin();
  await supabase.from("products").delete().eq("id", productId);
  revalidatePath("/admin");
  revalidatePath("/");
}
