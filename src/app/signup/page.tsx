"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await supabase.auth.signUp({ email, password });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setDone(true);
  }

  if (done) {
    return (
      <main className="mx-auto max-w-sm px-6 py-24">
        <h1 className="text-2xl font-bold">Check your email</h1>
        <p className="mt-4 text-white/70">
          We sent a confirmation link to {email}. Confirm it, then{" "}
          <Link href="/login" className="text-brand-400 underline">
            sign in
          </Link>
          .
        </p>
        <p className="mt-2 text-xs text-white/40">
          (If you turned off email confirmation in Supabase, you can sign in
          right away.)
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-24">
      <h1 className="text-2xl font-bold">Create an account</h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {error && (
          <p className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
        <div>
          <label className="mb-2 block text-sm font-medium text-white/80">
            Email
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 outline-none focus:border-brand-400"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-white/80">
            Password
          </label>
          <input
            required
            minLength={6}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 outline-none focus:border-brand-400"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-brand-500 px-6 py-2.5 font-medium text-black hover:bg-brand-600 disabled:opacity-50"
        >
          {loading ? "Creating account…" : "Sign up"}
        </button>
      </form>

      <p className="mt-6 text-sm text-white/60">
        Already have an account?{" "}
        <Link href="/login" className="text-brand-400 underline">
          Sign in
        </Link>
      </p>
    </main>
  );
}
