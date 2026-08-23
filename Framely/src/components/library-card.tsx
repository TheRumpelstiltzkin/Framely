"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Loader2, LogOut, Trash2 } from "lucide-react";

export function LibraryCard({
  id,
  name,
  thumb,
  width,
  height,
  createdAt,
}: {
  id: string;
  name: string;
  thumb: string;
  width: number;
  height: number;
  createdAt: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function onDelete() {
    if (deleting) return;
    setDeleting(true);
    try {
      await fetch(`/api/edits/${id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  const date = new Date(createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <div className="card card-hover group overflow-hidden">
      <Link
        href={`/editor?edit=${id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-cream"
        aria-label={`Reopen ${name} in the editor`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumb}
          alt={`Preview of ${name}`}
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
        <span className="absolute right-3 top-3 grid size-8 translate-y-1 place-items-center rounded-full bg-ink text-paper opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </Link>
      <div className="flex items-center gap-2 p-3.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.9rem] font-bold">{name}</p>
          <p className="mt-0.5 font-mono text-[0.68rem] text-ink-3 tabular">
            {width} × {height} · {date}
          </p>
        </div>
        <button
          onClick={onDelete}
          disabled={deleting}
          className="grid size-8 shrink-0 place-items-center rounded-full text-ink-3 transition-colors hover:bg-signal-tint hover:text-signal-deep"
          aria-label={`Delete ${name}`}
        >
          {deleting ? (
            <Loader2 className="size-4 animate-spin-slow" aria-hidden="true" />
          ) : (
            <Trash2 className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      onClick={async () => {
        setBusy(true);
        await fetch("/api/auth/sign-out", { method: "POST" });
        router.push("/");
        router.refresh();
      }}
      disabled={busy}
      className="btn btn-ghost btn-sm"
    >
      {busy ? (
        <Loader2 className="size-4 animate-spin-slow" aria-hidden="true" />
      ) : (
        <LogOut className="size-4" aria-hidden="true" />
      )}
      Sign out
    </button>
  );
}
