import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/SignOutButton";

export default async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();
    isAdmin = profile?.is_admin ?? false;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-zinc-900/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-white transition-colors duration-200 hover:text-white/80"
        >
          Shopfront
        </Link>
        <nav className="flex items-center gap-6 text-sm text-zinc-400">
          <Link
            href="/"
            className="transition-colors duration-200 hover:text-white"
          >
            Shop
          </Link>
          {user && (
            <Link
              href="/cart"
              className="transition-colors duration-200 hover:text-white"
            >
              Cart
            </Link>
          )}
          {user && (
            <Link
              href="/orders"
              className="transition-colors duration-200 hover:text-white"
            >
              Orders
            </Link>
          )}
          {isAdmin && (
            <Link
              href="/admin"
              className="transition-colors duration-200 hover:text-white"
            >
              Admin
            </Link>
          )}
          {user ? (
            <SignOutButton />
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-white px-4 py-1.5 font-medium text-black transition-colors duration-200 hover:bg-zinc-200"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
