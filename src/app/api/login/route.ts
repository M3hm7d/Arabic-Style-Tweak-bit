import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { cookieOpts, login } from "@/lib/auth";


export async function POST(req: Request) {
try {
const { email, password } = await req.json();
if (!email || !password) {
return NextResponse.json({ error: "invalid" }, { status: 400 });
}
const token = await login(email, password);
if (!token) {
return NextResponse.json({ error: "unauthorized" }, { status: 401 });
}
(await cookies()).set("session", token, cookieOpts);
return NextResponse.json({ ok: true });
} catch (e) {
return NextResponse.json({ error: "server_error" }, { status: 500 });
}
}