import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";


export async function GET() {
const sess = await getAuth();
if (!sess) return NextResponse.json({ user: null }, { status: 401 });
return NextResponse.json({ user: sess });
}