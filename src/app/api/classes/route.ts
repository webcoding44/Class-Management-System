import { NextResponse } from "next/server";
import { db } from "@/db";
import { classes } from "@/db/schema";
import { getClasses, parseInput, toItem } from "@/lib/classes";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getClasses());
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = parseInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const total = parsed.value.materials || 12;
  const done = Math.round(total * 0.2);
  const mid = Math.round(total * 0.2);
  const [row] = await db
    .insert(classes)
    .values({
      ...parsed.value,
      status: "active",
      progressDone: done,
      progressMid: mid,
      progressTodo: Math.max(1, total - done - mid),
    })
    .returning();
  return NextResponse.json(toItem(row), { status: 201 });
}
