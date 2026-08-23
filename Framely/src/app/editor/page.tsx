import type { Metadata } from "next";
import { db } from "@/db";
import { edits } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import EditorApp from "@/components/editor/editor-app";
import type { EditorTab } from "@/components/editor/panels";
import type { EditSettings } from "@/lib/image/presets";

export const metadata: Metadata = {
  title: "Editor — resize, filter, remove backgrounds, batch export",
  description:
    "Free browser photo editor: platform-perfect sizes, signature blur backdrops, filters, on-device AI background removal, and batch ZIP export. No watermark, no credits.",
};

const TABS: EditorTab[] = ["size", "filter", "adjust", "backdrop", "ai", "batch"];

export default async function EditorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();

  let initialEdit: { name: string; settings: EditSettings; source: string } | null = null;
  const editId = typeof params.edit === "string" ? params.edit : null;
  if (editId && user) {
    const rows = await db
      .select()
      .from(edits)
      .where(and(eq(edits.id, editId), eq(edits.userId, user.id)))
      .limit(1);
    const row = rows[0];
    if (row) {
      initialEdit = { name: row.name, settings: row.settings as EditSettings, source: row.source };
    }
  }

  const tabParam = typeof params.tab === "string" ? params.tab : null;
  const initialTab = TABS.find((t) => t === tabParam);

  return <EditorApp initialEdit={initialEdit} initialTab={initialTab} signedIn={!!user} />;
}
