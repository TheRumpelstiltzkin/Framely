import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { edits } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { SiteNav, SiteFooter } from "@/components/chrome";
import { LibraryCard, SignOutButton } from "@/components/library-card";
import { ImagePlus } from "lucide-react";

export const metadata: Metadata = {
  title: "Your library",
  description: "Every edit you've saved — reopen, tweak, and export again. Free, always.",
};

export default async function LibraryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const rows = await db
    .select()
    .from(edits)
    .where(eq(edits.userId, user.id))
    .orderBy(desc(edits.createdAt))
    .limit(200);

  return (
    <div className="min-h-dvh bg-paper">
      <SiteNav user={user} />
      <main className="wrap pb-10 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow reveal">Library</p>
            <h1 className="display-xl reveal mt-2" style={{ ["--d" as string]: "60ms" }}>
              {user.name.split(" ")[0]}&apos;s edits
            </h1>
            <p className="lead reveal mt-3 max-w-lg !text-[1rem]" style={{ ["--d" as string]: "120ms" }}>
              {rows.length} saved project{rows.length === 1 ? "" : "s"} · stored in your account ·
              export again anytime
            </p>
          </div>
          <div className="flex gap-2 reveal" style={{ ["--d" as string]: "180ms" }}>
            <SignOutButton />
            <Link href="/editor" className="btn btn-primary btn-sm">
              <ImagePlus className="size-4" aria-hidden="true" />
              New edit
            </Link>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="card mt-12 grid place-items-center px-6 py-20 text-center">
            <span className="grid size-16 place-items-center rounded-2xl bg-signal-tint">
              <ImagePlus className="size-7 text-signal-deep" aria-hidden="true" />
            </span>
            <h2 className="display-lg mt-5 !text-[1.5rem]">Nothing saved yet</h2>
            <p className="mt-2 max-w-sm text-[0.92rem] text-ink-2">
              Open the editor, make something gorgeous, and hit Save — it&apos;ll live right here.
            </p>
            <Link href="/editor" className="btn btn-primary mt-6">Start your first edit</Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rows.map((row, i) => (
              <div key={row.id} className="reveal" style={{ ["--d" as string]: `${Math.min(i, 8) * 60}ms` }}>
                <LibraryCard
                  id={row.id}
                  name={row.name}
                  thumb={row.thumb}
                  width={row.width}
                  height={row.height}
                  createdAt={row.createdAt.toISOString()}
                />
              </div>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
