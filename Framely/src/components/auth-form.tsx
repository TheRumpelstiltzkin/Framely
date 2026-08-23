"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowRight, Loader2, Sparkles } from "lucide-react";

export default function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isSignUp = mode === "sign-up";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/auth/${isSignUp ? "sign-up" : "sign-in"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isSignUp ? { name, email, password } : { email, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Something went wrong — try again.");
        return;
      }
      router.push("/editor");
      router.refresh();
    } catch {
      setError("Network hiccup — try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card w-full max-w-md p-7 sm:p-8">
      <span className="grid size-12 place-items-center rounded-2xl bg-signal shadow-signal">
        <Sparkles className="size-6 text-white" aria-hidden="true" />
      </span>
      <h1 className="display-lg mt-5 !text-[1.7rem]">
        {isSignUp ? "Create your free studio" : "Welcome back"}
      </h1>
      <p className="mt-2 text-[0.92rem] leading-relaxed text-ink-2">
        {isSignUp
          ? "Save projects to your library and reopen them anywhere. Free forever — no card, no credits, no watermark."
          : "Sign in to open your saved edits. Still free, still no watermark."}
      </p>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl bg-signal-tint px-4 py-3 text-[0.85rem] font-medium text-signal-deep"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        {isSignUp && (
          <div>
            <label htmlFor="name" className="label">Name</label>
            <input
              id="name"
              className="field"
              placeholder="Ava Chen"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
              maxLength={60}
            />
          </div>
        )}
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            type="email"
            className="field"
            placeholder="you@studio.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="password" className="label">Password</label>
            {isSignUp && <span className="font-mono text-[0.68rem] text-ink-3">6+ characters</span>}
          </div>
          <input
            id="password"
            type="password"
            className="field"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isSignUp ? "new-password" : "current-password"}
            required
            minLength={6}
          />
        </div>
        <button type="submit" disabled={busy} className="btn btn-primary w-full">
          {busy ? (
            <Loader2 className="size-4 animate-spin-slow" aria-hidden="true" />
          ) : (
            <ArrowRight className="size-4" aria-hidden="true" />
          )}
          {isSignUp ? "Create free account" : "Sign in"}
        </button>
      </form>

      {!isSignUp && (
        <button
          type="button"
          onClick={() => {
            setEmail("demo@framely.app");
            setPassword("demo1234");
          }}
          className="mt-3 w-full rounded-xl border border-dashed border-line-2 px-4 py-2.5 text-[0.82rem] font-medium text-ink-2 transition-colors hover:border-signal hover:text-ink"
        >
          Use the demo account — <span className="font-mono">demo@framely.app</span>
        </button>
      )}

      <p className="mt-5 text-center text-[0.88rem] text-ink-2">
        {isSignUp ? (
          <>
            Already have an account?{" "}
            <Link href="/sign-in" className="font-bold text-signal-deep underline-offset-4 hover:underline">
              Sign in
            </Link>
          </>
        ) : (
          <>
            New to Framely?{" "}
            <Link href="/sign-up" className="font-bold text-signal-deep underline-offset-4 hover:underline">
              Create a free account
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
