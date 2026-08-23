import { NextResponse } from "next/server";
import { db } from "@/db";
import { edits } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  await db.delete(edits).where(and(eq(edits.id, id), eq(edits.userId, user.id)));
  return NextResponse.json({ ok: true });
}
