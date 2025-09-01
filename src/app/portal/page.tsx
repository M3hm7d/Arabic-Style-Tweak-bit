"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck, Cpu, LogOut, ListChecks, ClipboardList, Trash2, Menu, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

type PentestType = "web" | "api" | "mobile" | "external-network" | "internal-network";
type Compliance = "none" | "iso27001" | "pci-dss" | "nist" | "soc2";

interface PentestRequest {
  id: string;
  orgName: string;
  contactName: string;
  email: string;
  phone?: string;
  scopeSummary: string;
  targets: string[];
  pentestType: PentestType[];
  withReport: boolean;
  compliance: Compliance;
  startDate?: string;
  ndaUrl?: string;
  notes?: string;
  createdAt: string;
}

interface DeviceIntake {
  id: string;
  customerName: string;
  email: string;
  deviceType: string;
  makeModel?: string;
  serial?: string;
  issues: string[];
  services: string[];
  urgent: boolean;
  dropOffDate?: string;
  notes?: string;
  createdAt: string;
}

interface Me { email: string; role: "ADMIN" | "CLIENT"; sub: string }

const fade = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };
const gradientClass = "bg-[radial-gradient(80%_80%_at_50%_0%,#ffffff_0%,#f8fafc_50%,#f1f5f9_100%)]";

export default function PortalPage() {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [navOpen, setNavOpen] = useState(false);
  const [pentests, setPentests] = useState<PentestRequest[]>([]);
  const [devices, setDevices] = useState<DeviceIntake[]>([]);
  const [delPentest, setDelPentest] = useState<Set<string>>(new Set());
  const [delDevice, setDelDevice] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      try {
        const rMe = await fetch("/api/me");
        if (rMe.ok) {
          const { user } = await rMe.json();
          setMe(user);
        }
        const rData = await fetch("/api/my");
        if (rData.ok) {
          const data = await rData.json();
          const toArr = (v: any) => (Array.isArray(v) ? v : []);
          setPentests((data.pentests || []).map((p: any) => ({ ...p, targets: toArr(p.targets), pentestType: toArr(p.pentestType) })));
          setDevices((data.devices || []).map((d: any) => ({ ...d, issues: toArr(d.issues), services: toArr(d.services) })));
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const stats = useMemo(() => {
    const urgentDevices = devices.filter(d => d.urgent).length;
    const scheduledPentests = pentests.filter(p => !!p.startDate).length;
    return [
      { label: "إجمالي اختبارات الاختراق", value: pentests.length, icon: <ShieldCheck className="size-4" /> },
      { label: "إجمالي الأجهزة", value: devices.length, icon: <Cpu className="size-4" /> },
      { label: "أجهزة عاجلة", value: urgentDevices, icon: <ClipboardList className="size-4" /> },
      { label: "اختبارات مجدولة", value: scheduledPentests, icon: <ListChecks className="size-4" /> },
    ];
  }, [pentests, devices]);

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    window.location.href = "/?logout=1";
  }

  async function handleDeletePentest(id: string) {
    if (!confirm("حذف طلب الاختبار؟ هذا الإجراء لا يمكن التراجع عنه.")) return;
    setDelPentest(prev => new Set(prev).add(id));
    try {
      const r = await fetch(`/api/pentest-requests/${id}`, { method: "DELETE" });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j?.error || `delete failed (${r.status})`);
      }
      setPentests(prev => prev.filter(p => p.id !== id));
    } catch (e: any) {
      alert(e?.message || "فشل الحذف");
    } finally {
      setDelPentest(prev => {
        const n = new Set(prev); n.delete(id); return n;
      });
    }
  }

  async function handleDeleteDevice(id: string) {
    if (!confirm("حذف نموذج الجهاز؟ هذا الإجراء لا يمكن التراجع عنه.")) return;
    setDelDevice(prev => new Set(prev).add(id));
    try {
      const r = await fetch(`/api/device-intakes/${id}`, { method: "DELETE" });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j?.error || `delete failed (${r.status})`);
      }
      setDevices(prev => prev.filter(d => d.id !== id));
    } catch (e: any) {
      alert(e?.message || "فشل الحذف");
    } finally {
      setDelDevice(prev => {
        const n = new Set(prev); n.delete(id); return n;
      });
    }
  }

  return (
    <div dir="rtl" lang="ar" className={`min-h-screen ${gradientClass} text-slate-900`}>
      <Header me={me} navOpen={navOpen} onToggleNav={() => setNavOpen(v => !v)} onLogout={logout} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-24 text-right">
        <motion.div variants={fade} initial="hidden" animate="show" className="py-10">
          <h1 className="text-2xl sm:text-3xl font-semibold">بوابة العميل</h1>
          <p className="text-slate-600">{me ? `مسجّل دخولًا كـ ${me.email}` : "جارٍ تحميل المستخدم…"}</p>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-4">
          {stats.map((s) => (
            <Card key={s.label} className="bg-white border border-slate-200">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="text-slate-700">{s.label}</span>
                  <span className="text-sky-600">{s.icon}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-semibold">{loading ? "—" : s.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="pentests" className="mt-10">
          <TabsList className="grid grid-cols-2 sm:w-[320px]">
            <TabsTrigger value="pentests">طلباتي للاختبار</TabsTrigger>
            <TabsTrigger value="devices">أجهزتي</TabsTrigger>
          </TabsList>

          <TabsContent value="pentests" className="mt-6">
            <Card className="bg-white border border-slate-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 justify-end">
                  طلبات اختبار الاختراق <ShieldCheck className="size-5" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {loading && <div className="text-sm text-slate-600">جارٍ التحميل…</div>}
                {!loading && pentests.length === 0 && <div className="text-sm text-slate-600">لا توجد طلبات حتى الآن.</div>}
                {pentests.map((p) => {
                  const deleting = delPentest.has(p.id);
                  return (
                    <div key={p.id} className="rounded-lg border border-slate-200 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-right">
                          <div className="text-sm text-slate-900 font-medium">{p.orgName} — {p.contactName} ({p.email})</div>
                          <div className="text-xs text-slate-500">{new Date(p.createdAt).toLocaleString()}</div>
                        </div>
                        <Button
                          variant="outline"
                          className="border-red-200 text-red-700 hover:bg-red-50"
                          onClick={() => handleDeletePentest(p.id)}
                          disabled={deleting}
                        >
                          <Trash2 className="size-4 ml-2" />
                          {deleting ? "جارِ الحذف…" : "حذف"}
                        </Button>
                      </div>
                      <div className="mt-2 text-sm text-slate-700 capitalize">الأنواع: {p.pentestType.join(", ") || "—"}</div>
                      <div className="text-xs text-slate-500 line-clamp-1">الأهداف: {p.targets.join(", ") || "—"}</div>
                      <div className="mt-2 flex items-center gap-2 justify-end">
                        <Badge className="bg-slate-100 text-slate-700 uppercase">{p.compliance}</Badge>
                        {p.withReport && <Badge className="bg-green-100 text-green-700">تقرير</Badge>}
                        {p.startDate && <Badge className="bg-blue-100 text-blue-700">البدء: {p.startDate}</Badge>}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="devices" className="mt-6">
            <Card className="bg-white border border-slate-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 justify-end">
                  نماذج الأجهزة <Cpu className="size-5" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {loading && <div className="text-sm text-slate-600">جارٍ التحميل…</div>}
                {!loading && devices.length === 0 && <div className="text-sm text-slate-600">لا توجد أجهزة مُضافة.</div>}
                {devices.map((d) => {
                  const deleting = delDevice.has(d.id);
                  return (
                    <div key={d.id} className="rounded-lg border border-slate-200 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-right">
                          <div className="text-sm text-slate-900 font-medium">{d.customerName} — {d.deviceType}</div>
                          <div className="text-xs text-slate-500">{new Date(d.createdAt).toLocaleString()}</div>
                        </div>
                        <Button
                          variant="outline"
                          className="border-red-200 text-red-700 hover:bg-red-50"
                          onClick={() => handleDeleteDevice(d.id)}
                          disabled={deleting}
                        >
                          <Trash2 className="size-4 ml-2" />
                          {deleting ? "جارِ الحذف…" : "حذف"}
                        </Button>
                      </div>
                      <div className="mt-2 text-sm text-slate-700">الخدمات: {d.services.join(", ") || "—"}</div>
                      <div className="text-xs text-slate-500 line-clamp-1">الأعطال: {d.issues.join(", ") || "—"}</div>
                      <div className="mt-2 flex items-center gap-2 justify-end">
                        {d.urgent && <Badge className="bg-red-100 text-red-700">عاجل</Badge>}
                        {d.dropOffDate && <Badge className="bg-blue-100 text-blue-700">التسليم: {d.dropOffDate}</Badge>}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Separator className="my-10 bg-slate-200" />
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
            <Badge className="mr-2 bg-blue-100 text-blue-700">البوابة</Badge>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
            <a href="/" className="hover:text-slate-900">الرئيسية</a>
            <a href="/#services" className="hover:text-slate-900">الخدمات</a>
            <a href="/#pricing" className="hover:text-slate-900">التسعير</a>
            <a href="/profile" className="hover:text-slate-900">ملفك</a>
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
            <a href="/#services" className="hover:text-slate-900">الخدمات</a>
            <a href="/#pricing" className="hover:text-slate-900">التسعير</a>
            <a href="/#contact" className="hover:text-slate-900">تواصل</a>
          </div>
        )}
      </div>
    </header>
  );
}