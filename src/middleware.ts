import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import * as jose from "jose";


const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "dev_secret");


export async function middleware(req: NextRequest) {
const token = req.cookies.get("session")?.value;
if (!token) return NextResponse.redirect(new URL("/?login=1", req.url));
try {
await jose.jwtVerify(token, secret);
return NextResponse.next();
} catch {
return NextResponse.redirect(new URL("/?login=1", req.url));
}
}


export const config = {
matcher: ["/admin/:path*", "/portal/:path*"],
};