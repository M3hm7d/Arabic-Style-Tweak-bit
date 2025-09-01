import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth, signSession } from "@/lib/auth";

export async function GET() {
  const sess = await requireAuth();
  if (!sess) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: sess.sub } });
  if (!user) return NextResponse.json({ error: "not_found" }, { status: 404 });

  return NextResponse.json({ user: { id: user.id, email: user.email, role: user.role } });
}

export async function PATCH(req: Request) {
  const sess = await requireAuth();
  if (!sess) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { email, role, currentPassword } = body as {
    email?: string;
    role?: "ADMIN" | "CLIENT";
    currentPassword?: string;
  };

  if (!currentPassword) {
    return NextResponse.json({ error: "current_password_required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: sess.sub } });
  if (!user) return NextResponse.json({ error: "not_found" }, { status: 404 });

  // Passwords are plaintext per your setup (dev only!)
  if (user.password !== currentPassword) {
    return NextResponse.json({ error: "invalid_password" }, { status: 401 });
  }

  const data: Record<string, any> = {};
  if (typeof email === "string" && email.toLowerCase() !== user.email) {
    data.email = email.toLowerCase();
  }

  if (typeof role === "string" && role !== user.role) {
    if (sess.role !== "ADMIN") {
      return NextResponse.json({ error: "forbidden_role_change" }, { status: 403 });
    }
    data.role = role;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ user: { id: user.id, email: user.email, role: user.role } });
  }

  try {
    const updated = await prisma.user.update({
      where: { id: user.id },
      data,
      select: { id: true, email: true, role: true },
    });

    // reissue session with fresh claims
    const jwt = await signSession({ sub: updated.id, role: updated.role, email: updated.email });
    const res = NextResponse.json({ user: updated });
    res.cookies.set("auth", jwt, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (e: any) {
    // likely unique email constraint
    if (String(e?.code) === "P2002") {
      return NextResponse.json({ error: "email_already_in_use" }, { status: 400 });
    }
    return NextResponse.json({ error: e?.message || "update_failed" }, { status: 400 });
  }
}
