import { cookies } from "next/headers";
import * as jose from "jose";
import { prisma } from "@/lib/db";


const COOKIE = "session";
const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "dev_secret");
const alg = "HS256";


export type SessionPayload = { sub: string; role: "ADMIN" | "CLIENT"; email: string };


export async function signSession(payload: SessionPayload) {
const jwt = await new jose.SignJWT(payload)
.setProtectedHeader({ alg })
.setIssuedAt()
.setExpirationTime("7d")
.sign(secret);
return jwt;
}


export async function verifySession(token?: string): Promise<SessionPayload | null> {
try {
if (!token) return null;
const { payload } = await jose.jwtVerify(token, secret);
return payload as SessionPayload;
} catch {
return null;
}
}


export async function getAuth() {
const token = (await cookies()).get(COOKIE)?.value;
return verifySession(token);
}


export async function requireAuth(role?: "ADMIN" | "CLIENT") {
const sess = await getAuth();
if (!sess) return null;
if (role && sess.role !== role) return null;
return sess;
}


export async function login(email: string, password: string) {
const user = await prisma.user.findUnique({ where: { email } });
if (!user) return null;
// plaintext compare per request (do NOT use in production)
if (user.password !== password) return null;
const jwt = await signSession({ sub: user.id, role: user.role, email: user.email });
return jwt;
}


export const cookieOpts = {
httpOnly: true,
secure: process.env.NODE_ENV === "production",
sameSite: "lax" as const,
path: "/",
};