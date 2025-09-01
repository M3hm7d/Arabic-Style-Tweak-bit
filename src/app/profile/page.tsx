"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Menu, X, LogOut } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

type Role = "ADMIN" | "CLIENT";
interface Me { id: string; email: string; role: Role; sub?: string }

const fade = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };
const gradientClass = "bg-[radial-gradient(80%_80%_at_50%_0%,#ffffff_0%,#f8fafc_50%,#f1f5f9_100%)]";

export default function ProfilePage() {
  const [me, setMe] = useState<Me | null>(null);
  const [navOpen, setNavOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("CLIENT");
  const [currentPassword, setCurrentPassword] = useState("");
  const [needPassword, setNeedPassword] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const r = await fetch("/api/profile");
      if (r.ok) {
        const data = await r.json();
        const u = data.user as Me;
        setMe(u);
        setEmail(u.email);
        setRole(u.role);
      } else if (r.status === 401) {
        window.location.href = "/"; // not logged in
      }
    })();
  }, []);

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    window.location.href = "/?logout=1";
  }

  function resetEdits() {
    if (!me) return;
    setEmail(me.email);
    setRole(me.role);
    setCurrentPassword("");
    setNeedPassword(false);
    setMsg(null);
  }

  async function onSave() {
    try {
      setMsg(null);
      if (!needPassword) {
        // أول نقرة: إظهار حقل كلمة المرور
        setNeedPassword(true);
        return;
      }
      if (!currentPassword) {
        setMsg("فضلاً أدخل كلمة المرور الحالية لتأكيد التغييرات.");
        return;
      }
      setSaving(true);
      const r = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, role, currentPassword }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.error || `save_failed_${r.status}`);

      const updated = j.user as Me;
      setMe(updated);
      setEmail(updated.email);
      setRole(updated.role);
      setEditing(false);
      setNeedPassword(false);
      setCurrentPassword("");
      setMsg("تم الحفظ!");
      setTimeout(() => setMsg(null), 1500);
    } catch (e: any) {
      setMsg(e?.message || "فشل حفظ التغييرات.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div dir="rtl" lang="ar" className={`min-h-screen ${gradientClass} text-slate-900`}>
      <Header me={me} navOpen={navOpen} onToggleNav={() => setNavOpen(v => !v)} onLogout={logout} />

      <main className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pb-24 text-right">
        <motion.div variants={fade} initial="hidden" animate="show" className="py-10">
          <h1 className="text-2xl sm:text-3xl font-semibold">الملف الشخصي</h1>
          <p className="text-slate-600">{me ? `مسجّل دخولًا كـ ${me.email}` : "جارٍ التحميل…"}</p>
        </motion.div>

        <Card className="bg-white border border-slate-200">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>تفاصيل الحساب</span>
              <Badge className="bg-blue-100 text-blue-700">آمن</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid sm:grid-cols-3 gap-4 items-center">
              <Label className="text-slate-700">البريد الإلكتروني</Label>
              <div className="sm:col-span-2">
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!editing}
                  className={!editing ? "opacity-70" : ""}
                  placeholder="you@company.com"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 items-center">
              <Label className="text-slate-700">الدور</Label>
              <div className="sm:col-span-2">
                <Select
                  value={role}
                  onValueChange={(v) => setRole(v as Role)}
                  disabled={!editing || (me?.role !== "ADMIN")}
                >
                  <SelectTrigger className={`bg-white border-slate-200 ${(!editing || me?.role !== "ADMIN") ? "opacity-70" : ""}`}>
                    <SelectValue placeholder="اختر" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-slate-200 text-slate-900">
                    <SelectItem value="CLIENT">عميل</SelectItem>
                    <SelectItem value="ADMIN">مسؤول</SelectItem>
                  </SelectContent>
                </Select>
                {me && me.role !== "ADMIN" && (
                  <p className="text-xs text-slate-500 mt-1">التغيير متاح للمسؤولين فقط.</p>
                )}
              </div>
            </div>

            {editing && needPassword && (
              <div className="grid sm:grid-cols-3 gap-4 items-center">
                <Label className="text-slate-700">كلمة المرور الحالية</Label>
                <div className="sm:col-span-2">
                  <Input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                  <p className="text-xs text-slate-500 mt-1">مطلوبة لتأكيد تغييرات الملف الشخصي.</p>
                </div>
              </div>
            )}

            {msg && <div className="text-sm text-slate-700">{msg}</div>}

            <Separator className="bg-slate-200" />

            <div className="flex gap-2 justify-start">
              {!editing ? (
                <Button onClick={() => { setEditing(true); setMsg(null); }} className="bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">
                  تعديل الملف
                </Button>
              ) : (
                <>
                  <Button variant="outline" className="border-slate-200" onClick={() => { setEditing(false); resetEdits(); }}>
                    إلغاء
                  </Button>
                  <Button onClick={onSave} disabled={saving} className="bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">
                    {saving ? "جارِ الحفظ…" : (needPassword ? "تأكيد الحفظ" : "حفظ")}
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function Header({ me, navOpen, onToggleNav, onLogout }: { me: Me | null; navOpen: boolean; onToggleNav: () => void; onLogout: () => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="absolute inset-0 blur-xl bg-gradient-to-br from-sky-400/20 to-blue-400/20 rounded-full" />
              <ShieldCheck className="relative size-8 text-sky-600" />
            </div>
            <span className="font-semibold tracking-wide">TweakBit</span>
            <Badge className="mr-2 bg-blue-100 text-blue-700">الملف</Badge>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
            <a href="/" className="hover:text-slate-900">الرئيسية</a>
            <a href="/portal" className="hover:text-slate-900">البوابة</a>
          </nav>

          <div className="flex items-center gap-2">
            <Button onClick={onLogout} className="bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">
              <LogOut className="ml-2 size-4" /> تسجيل الخروج
            </Button>
            <Button variant="ghost" className="md:hidden" onClick={onToggleNav}>
              {navOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>

        {navOpen && (
          <div className="md:hidden grid grid-cols-2 gap-4 pb-4 text-sm text-slate-600 text-right">
            <a href="/" className="hover:text-slate-900">الرئيسية</a>
            <a href="/portal" className="hover:text-slate-900">البوابة</a>
          </div>
        )}
      </div>
    </header>
  );
}