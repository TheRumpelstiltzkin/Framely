import { NextResponse } from "next/server";
import { db } from "@/db";
import { edits } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getCurrentUser, newId } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const rows = await db
    .select()
    .from(edits)
    .where(eq(edits.userId, user.id))
    .orderBy(desc(edits.createdAt))
    .limit(200);
  return NextResponse.json({ edits: rows });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  let body: {
    name?: string;
    settings?: unknown;
    width?: number;
    height?: number;
    source?: string;
    thumb?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = (body.name ?? "").trim().slice(0, 80) || "Untitled edit";
  const source = body.source ?? "";
  const thumb = body.thumb ?? "";
  if (!body.settings || typeof body.settings !== "object") {
    return NextResponse.json({ error: "Missing settings." }, { status: 400 });
  }
  if (!source || source.length > 3_500_000) {
    return NextResponse.json({ error: "Photo payload is too large to save." }, { status: 413 });
  }
  if (!thumb || thumb.length > 700_000) {
    return NextResponse.json({ error: "Thumbnail payload is too large." }, { status: 413 });
  }

  const id = newId("edit");
  await db.insert(edits).values({
    id,
    userId: user.id,
    name,
    settings: body.settings,
    width: Math.min(8000, Math.max(1, Math.round(body.width ?? 1080))),
    height: Math.min(8000, Math.max(1, Math.round(body.height ?? 1080))),
    source,
    thumb,
  });
  return NextResponse.json({ ok: true, id });
}
