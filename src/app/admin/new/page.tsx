import Link from "next/link";
import { createProduct } from "@/app/actions/products";

export default function NewProductPage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <Link href="/admin" className="text-sm text-white/50 hover:text-white">
        ← Back to admin
      </Link>
      <h1 className="mt-4 text-2xl font-bold">New product</h1>

      <form action={createProduct} className="mt-8 space-y-5">
        <Field label="Name" name="name" required />
        <Field label="Description" name="description" textarea />
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Price (INR)"
            name="price"
            type="number"
            step="1"
            required
          />
          <Field label="Stock" name="stock" type="number" required />
        </div>
        <Field
          label="Category"
          name="category"
          placeholder="e.g. electronics"
        />
        <Field
          label="Image URL"
          name="image_url"
          placeholder="https://..."
          required
        />

        <button
          type="submit"
          className="rounded-lg bg-brand-500 px-6 py-2.5 font-medium text-black hover:bg-brand-600"
        >
          Create product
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
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  step?: string;
  required?: boolean;
  textarea?: boolean;
  placeholder?: string;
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
          placeholder={placeholder}
          className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 outline-none focus:border-brand-400"
        />
      ) : (
        <input
          name={name}
          type={type}
          step={step}
          required={required}
          placeholder={placeholder}
          className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 outline-none focus:border-brand-400"
        />
      )}
    </div>
  );
}
