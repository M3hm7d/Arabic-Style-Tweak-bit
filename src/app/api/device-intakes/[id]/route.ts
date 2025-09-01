import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const sess = await requireAuth();
  if (!sess) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const id = params.id;
  const item = await prisma.deviceIntake.findUnique({ where: { id } });
  if (!item) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const isOwnerById = item.userId && item.userId === sess.sub;
  const isOwnerByEmail = !item.userId && item.email?.toLowerCase() === (sess.email || "").toLowerCase();
  const isAdmin = sess.role === "ADMIN";
  if (!(isOwnerById || isOwnerByEmail || isAdmin)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  await prisma.deviceIntake.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
