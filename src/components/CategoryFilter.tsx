"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

export default function CategoryFilter({
  categories,
}: {
  categories: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const active = searchParams.get("category");

  function go(category: string | null) {
    const href = category ? `/?category=${category}` : "/";
    startTransition(() => {
      router.push(href);
    });
  }

  return (
    <div
      className={`flex flex-wrap gap-2 transition-opacity duration-200 ${
        isPending ? "opacity-60" : "opacity-100"
      }`}
    >
      <Pill label="All" active={!active} onClick={() => go(null)} />
      {categories.map((c) => (
        <Pill key={c} label={c} active={active === c} onClick={() => go(c)} />
      ))}
    </div>
  );
}

function Pill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-4 py-1.5 text-sm capitalize transition-all duration-300 ease-out ${
        active
          ? "border-white bg-white text-black shadow-sm"
          : "border-white/15 text-zinc-400 hover:border-white/40 hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}
