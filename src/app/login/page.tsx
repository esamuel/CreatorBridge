"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import Link from "next/link";
import { useMemo, useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState<"email" | "google" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const origin = useMemo(() => {
    if (typeof window === "undefined") return "";
    return window.location.origin;
  }, []);

  const canSubmit = email.trim().length > 3 && email.includes("@");

  async function signInWithMagicLink() {
    setError(null);
    setMessage(null);
    setLoading("email");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${origin}/auth/callback`,
        },
      });
      if (signInError) throw signInError;
      setMessage("Check your email for a magic link to sign in.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to send magic link.");
    } finally {
      setLoading(null);
    }
  }

  async function signInWithGoogle() {
    setError(null);
    setMessage(null);
    setLoading("google");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/auth/callback`,
        },
      });
      if (oauthError) throw oauthError;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Google sign-in failed.");
      setLoading(null);
    }
  }

  return (
    <div className="cb-soft-bg relative min-h-screen text-zinc-950 dark:bg-gradient-to-b dark:from-black dark:via-black dark:to-zinc-950 dark:text-zinc-50">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-44 left-1/2 h-[640px] w-[640px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-400/25 via-fuchsia-400/10 to-transparent blur-3xl dark:from-indigo-500/15 dark:via-fuchsia-500/10" />
        <div className="absolute -bottom-56 left-[-140px] h-[680px] w-[680px] rounded-full bg-gradient-to-tr from-fuchsia-400/20 via-indigo-400/10 to-transparent blur-3xl dark:from-fuchsia-500/12 dark:via-indigo-500/10" />
      </div>

      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-semibold text-white shadow-sm ring-1 ring-black/5">
            CB
          </div>
          <span className="text-base font-semibold tracking-tight">
            CreatorBridge
          </span>
        </Link>
        <Link
          href="/"
          className="rounded-full px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/10"
        >
          Back to site
        </Link>
      </header>

      <main className="relative mx-auto w-full max-w-md px-6 pb-16 pt-10">
        <div className="text-center">
          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
            Log in to manage creators, outreach, and campaigns.
          </p>
        </div>

        <div className="mt-8 rounded-3xl border border-zinc-200/70 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5">
          <button
            type="button"
            onClick={signInWithGoogle}
            disabled={loading !== null}
            className="inline-flex h-11 w-full items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-4 text-sm font-semibold text-white shadow-sm ring-1 ring-black/5 hover:from-indigo-600 hover:to-fuchsia-600 disabled:opacity-60"
          >
            {loading === "google" ? "Opening Google…" : "Continue with Google"}
          </button>

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-zinc-200 dark:bg-white/10" />
            <span className="text-xs text-zinc-500 dark:text-zinc-400">or</span>
            <div className="h-px flex-1 bg-zinc-200 dark:bg-white/10" />
          </div>

          <label className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Email (magic link)
          </label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="mt-2 h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-900 outline-none ring-0 focus:border-zinc-400 dark:border-white/10 dark:bg-black/30 dark:text-white dark:focus:border-white/30"
          />
          <button
            type="button"
            onClick={signInWithMagicLink}
            disabled={!canSubmit || loading !== null}
            className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-full border border-indigo-200/70 bg-white px-4 text-sm font-semibold text-zinc-900 shadow-sm hover:bg-zinc-50 disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
          >
            {loading === "email" ? "Sending…" : "Send magic link"}
          </button>

          {message ? (
            <p className="mt-4 text-sm text-emerald-700 dark:text-emerald-300">
              {message}
            </p>
          ) : null}
          {error ? (
            <p className="mt-4 text-sm text-red-700 dark:text-red-300">
              {error}
            </p>
          ) : null}

          <div className="mt-6 text-xs text-zinc-500 dark:text-zinc-400">
            Tip: if login fails, confirm Supabase keys in <code>.env.local</code>
            (from <code>.env.example</code>).
          </div>
        </div>
      </main>
    </div>
  );
}

