import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { classes } from "@/db/schema";
import { toItem } from "@/lib/classes";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  const { id: raw } = await ctx.params;
  const id = Number(raw);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const patch: Partial<typeof classes.$inferInsert> = {};
  if (body.status === "active" || body.status === "inactive") {
    patch.status = body.status;
  }
  if (typeof body.title === "string" && body.title.trim().length >= 2) {
    patch.title = body.title.trim().slice(0, 80);
  }
  if (typeof body.featured === "boolean") {
    patch.featured = body.featured;
    if (body.featured) {
      // keep at most two pinned classes: unpin the oldest one
      const pinned = await db
        .select()
        .from(classes)
        .where(eq(classes.featured, true))
        .orderBy(asc(classes.id));
      const others = pinned.filter((p) => p.id !== id);
      if (others.length >= 2) {
        await db
          .update(classes)
          .set({ featured: false })
          .where(eq(classes.id, others[0].id));
      }
    }
  }
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }
  const [row] = await db
    .update(classes)
    .set(patch)
    .where(eq(classes.id, id))
    .returning();
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(toItem(row));
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id: raw } = await ctx.params;
  const id = Number(raw);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  await db.delete(classes).where(eq(classes.id, id));
  return NextResponse.json({ ok: true });
}
