import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  const sess = await requireAuth();
  if (!sess) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const userId = sess.sub;
  const email = sess.email.toLowerCase();

  const [pentests, devices] = await Promise.all([
    prisma.pentestRequest.findMany({
      where: {
        OR: [
          { userId },                // linked to account
          { email },                 // older submissions (pre-login) by same email
        ],
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.deviceIntake.findMany({
      where: {
        OR: [
          { userId },
          { email },
        ],
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({ pentests, devices });
}