import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateProduct } from "@/app/actions/products";

export default async function EditProductPage({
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

  const updateWithId = updateProduct.bind(null, product.id);

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <Link href="/admin" className="text-sm text-white/50 hover:text-white">
        ← Back to admin
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Edit product</h1>

      <form action={updateWithId} className="mt-8 space-y-5">
        <Field label="Name" name="name" defaultValue={product.name} required />
        <Field
          label="Description"
          name="description"
          textarea
          defaultValue={product.description}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Price (INR)"
            name="price"
            type="number"
            step="1"
            required
            defaultValue={(product.price_cents / 100).toString()}
          />
          <Field
            label="Stock"
            name="stock"
            type="number"
            required
            defaultValue={product.stock.toString()}
          />
        </div>
        <Field
          label="Category"
          name="category"
          defaultValue={product.category}
        />
        <Field
          label="Image URL"
          name="image_url"
          required
          defaultValue={product.image_url}
        />

        <button
          type="submit"
          className="rounded-lg bg-brand-500 px-6 py-2.5 font-medium text-black hover:bg-brand-600"
        >
          Save changes
        </button>
      </form>
    </main>
  );
}

function Field({
  label,
  name,
  type = "text",
  step,
  required,
  textarea,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  step?: string;
  required?: boolean;
  textarea?: boolean;
  defaultValue?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-white/80">
        {label}
      </label>
      {textarea ? (
        <textarea
          name={name}
          rows={4}
          defaultValue={defaultValue}
          className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 outline-none focus:border-brand-400"
        />
      ) : (
        <input
          name={name}
          type={type}
          step={step}
          required={required}
          defaultValue={defaultValue}
          className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 outline-none focus:border-brand-400"
        />
      )}
    </div>
  );
}
