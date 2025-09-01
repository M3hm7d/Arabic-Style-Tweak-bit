import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";


export async function GET() {
const sess = await requireAuth("ADMIN");
if (!sess) return NextResponse.json({ error: "forbidden" }, { status: 403 });
const [pentests, devices] = await Promise.all([
prisma.pentestRequest.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
prisma.deviceIntake.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
]);
return NextResponse.json({ pentests, devices });
}