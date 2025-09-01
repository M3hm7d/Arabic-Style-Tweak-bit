import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { deviceIntakeSchema } from "@/lib/validators";
import { requireAuth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = deviceIntakeSchema.parse(json);
    const sess = await requireAuth();

    const created = await prisma.deviceIntake.create({
      data: {
        customerName: parsed.customerName,
        email: parsed.email.toLowerCase(),     // normalize
        deviceType: parsed.deviceType,
        makeModel: parsed.makeModel || null,
        serial: parsed.serial || null,
        issues: parsed.issues,                 // Json (SQLite)
        services: parsed.services,             // Json (SQLite)
        urgent: parsed.urgent,
        dropOffDate: parsed.dropOffDate || null,
        notes: parsed.notes || null,
        userId: sess?.sub || null,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (e: any) {
    const msg = e?.issues?.[0]?.message || e?.message || "bad_request";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function GET() {
  // unchanged (admin-only listing)
  const sess = await requireAuth("ADMIN");
  if (!sess) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const items = await prisma.deviceIntake.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(items);
}
