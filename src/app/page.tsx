// /src/app/page.tsx
"use client";

import React, { useMemo, useReducer, useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck, Lock, Cpu, Scan, GaugeCircle, Wrench, Github, Menu, X, CreditCard, Calendar, ListChecks, ClipboardList,
} from "lucide-react";
import { Mail, Phone, Instagram } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";

export type PentestType = "web" | "api"  | "external-network" | "internal-network";
export type Compliance = "none" | "iso27001" | "pci-dss" | "nist" | "soc2";

export interface PentestRequest {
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

export interface DeviceIntake {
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

interface AppState { pentestQueue: PentestRequest[]; deviceQueue: DeviceIntake[]; themeDark: boolean; }
type Action =
  | { type: "ADD_PENTEST"; payload: PentestRequest }
  | { type: "ADD_DEVICE"; payload: DeviceIntake }
  | { type: "TOGGLE_THEME" };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "ADD_PENTEST": return { ...state, pentestQueue: [action.payload, ...state.pentestQueue] };
    case "ADD_DEVICE": return { ...state, deviceQueue: [action.payload, ...state.deviceQueue] };
    case "TOGGLE_THEME": return { ...state, themeDark: !state.themeDark };
    default: return state;
  }
}
const initialState: AppState = { pentestQueue: [], deviceQueue: [], themeDark: false };

const fade = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };
const gradientClass = "bg-[radial-gradient(80%_80%_at_50%_0%,#ffffff_0%,#f8fafc_50%,#f1f5f9_100%)]";

export default function TweakBitPage() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div dir="rtl" lang="ar" className={`min-h-screen ${gradientClass} text-slate-900`}>
      <Header
        themeDark={state.themeDark}
        onToggleTheme={() => dispatch({ type: "TOGGLE_THEME" })}
        onToggleNav={() => setNavOpen(v => !v)}
        navOpen={navOpen}
      />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-24 text-right">
        <Hero />

        <Section title="خدماتنا" subtitle="تعزيز | حماية | تحسين">
          <ServicesGrid />
        </Section>

        <Tabs defaultValue="pentest" className="mt-10">
          <TabsList className="grid grid-cols-2 sm:w-[520px]">
            <TabsTrigger value="pentest" className="capitalize">اختبار اختراق الويب والشبكات</TabsTrigger>
            <TabsTrigger value="pc" className="capitalize">تحسينات الحاسوب والأجهزة</TabsTrigger>
          </TabsList>

          <TabsContent value="pentest" className="mt-6">
            <PentestWizard onSubmit={(req) => dispatch({ type: "ADD_PENTEST", payload: req })} />
          </TabsContent>
          <TabsContent value="network" className="mt-6">
            <NetworkAuditBrief />
          </TabsContent>
          <TabsContent value="pc" className="mt-6">
            <PcTweaksIntake onSubmit={(d) => dispatch({ type: "ADD_DEVICE", payload: d })} />
          </TabsContent>
        </Tabs>

        <Section title="التسعير" subtitle="خطط واضحة مع مخرجات محددة">
          <PricingCards />
        </Section>

        <Section title="لماذا TweakBit" subtitle="منهج هندسي أولًا، تقارير مفصلة، وخصوصية أولًا">
          <WhyUs />
        </Section>

        <Section title="الأسئلة الشائعة" subtitle="إجابات سريعة">
          <Faq />
        </Section>

        <Section title="تواصل معنا" subtitle="لأي استفسار أو طلب عرض سعر">
          <ContactUs />
        </Section>
      </main>

      <Footer />
    </div>
  );
}

function Header({ themeDark, onToggleTheme, onToggleNav, navOpen }: { themeDark: boolean; onToggleTheme: () => void; onToggleNav: () => void; navOpen: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  async function handleLogin() {
    try {
      setLoggingIn(true);
      const r = await fetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j?.error || `login failed (${r.status})`);
      }
      window.location.href = "/portal";
    } catch (e: any) {
      alert(e?.message || "login failed");
    } finally {
      setLoggingIn(false);
    }
  }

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
            <Badge className="mr-1 bg-red-100 text-red-700">حماية</Badge>
            <Badge className="bg-blue-100 text-blue-700">تعزيز</Badge>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
            <a href="#services" className="hover:text-slate-900">الخدمات</a>
            <a href="#pricing" className="hover:text-slate-900">التسعير</a>
            <a href="#faq" className="hover:text-slate-900">الأسئلة الشائعة</a>
          </nav>

          <div className="flex items-center gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">
                  <Lock className="ml-2 size-4" /> دخول العملاء
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-white border-slate-200 text-slate-900">
                <DialogHeader>
                  <DialogTitle>بوابة العملاء</DialogTitle>
                  <DialogDescription>سجّل الدخول ببياناتك</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 pt-2 text-right">
                  <Label htmlFor="email" className="text-slate-700">البريد الإلكتروني</Label>
                  <Input id="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                  <Label htmlFor="password" className="text-slate-700">كلمة المرور</Label>
                  <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
                  <Button
                    className="mt-2 bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold"
                    onClick={handleLogin}
                    disabled={loggingIn || !email || !password}
                  >
                    {loggingIn ? <Loader className="mr-2" /> : <Lock className="ml-2 size-4" />} تسجيل الدخول
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Button variant="ghost" className="md:hidden" onClick={onToggleNav}>
              {navOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>

        {navOpen && (
          <div className="md:hidden grid grid-cols-2 gap-4 pb-4 text-sm text-slate-600 text-right">
            <a href="#services" className="hover:text-slate-900">الخدمات</a>
            <a href="#pricing" className="hover:text-slate-900">التسعير</a>
            <a href="#faq" className="hover:text-slate-900">الأسئلة الشائعة</a>
          </div>
        )}
      </div>
    </header>
  );
}

function Loader({ className = "" }: { className?: string }) {
  return <svg className={`size-4 animate-spin ${className}`} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
  </svg>;
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 opacity-40">
        <div className="absolute -top-24 right-1/2 h-64 w-64 translate-x-1/2 rounded-full bg-gradient-to-b from-sky-400/30 to-blue-400/20 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <motion.div variants={fade} initial="hidden" animate="show" className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600">
            <Lightning /> <span>تعزيز</span> <span className="opacity-50">•</span> <Lock className="size-3" /> <span>حماية</span> <span className="opacity-50">•</span> <Wrench className="size-3" /> <span>تحسين</span>
          </div>
          <h1 className="mt-4 text-3xl sm:text-5xl md:text-6xl font-semibold leading-tight">
            TweakBit: <span className="text-sky-600">اختبارات اختراق الويب والشبكات</span> + <span className="text-blue-600">تحسين أداء الحواسيب</span>
          </h1>
          <p className="mt-4 text-slate-600 max-w-2xl mx-auto">
            التخزين والحوسبه السحابية ب استخدام تقنيات AWS
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <a href="#services">
              <Button size="lg" className="bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">
                <Scan className="ml-2 size-5" /> استعرض الخدمات
              </Button>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Lightning() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-yellow-500">
      <path d="M13 2L3 14h7l-1 8L21 10h-7l-1-8z" fill="currentColor" />
    </svg>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  const anchor = title.toLowerCase().split(" ")[0];
  return (
    <section id={anchor} className="scroll-mt-20 mt-12">
      <div className="flex items-end justify-between">
        <div className="w-full text-right">
          <h2 className="text-xl sm:text-2xl font-semibold">{title}</h2>
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function ServicesGrid() {
  const services = [
    { title: "اختبار اختراق تطبيقات الويب والشبكات", icon: <ShieldCheck className="size-5" />, desc: "OWASP Top 10 • مراجعة كود ضمن SDLC • تدفقات دخول وخروج موثّقة وغير موثّقة • تقرير مع CVSS وحلول مقترحة", pills: ["OWASP", "CVSS", "تقرير"] },
    { title: "الحوسبه والتخزين السحابي بأستخدام تقنيات من AWS", icon: <ClipboardList className="size-5" />, desc: "EC2 Instances • S3 Buckets", pills: ["EC2", "S3", "AWS"] },
    { title: "تحسينات الحاسوب والعتاد", icon: <Cpu className="size-5" />, desc: "تشخيص العتاد • ضبط الحرارة والطاقة • إزالة نفخة ويندوز • فحص المشغلات وBIOS", pills: ["حرارة", "تعريفات", "طاقة"] },
  ];

  return (
    <div id="services" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {services.map((s) => (
        <Card key={s.title} className="bg-white border border-slate-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 justify-end">
              {s.title}
              <span className="rounded-xl bg-gradient-to-r from-sky-100 to-blue-100 p-2 text-sky-600">{s.icon}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            <p>{s.desc}</p>
            <div className="mt-3 flex flex-wrap gap-2 justify-end">
              {s.pills.map((p) => (
                <Badge key={p} className="bg-slate-100 text-slate-700">{p}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function PentestWizard({ onSubmit }: { onSubmit: (req: PentestRequest) => void }) {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState<Partial<PentestRequest>>({ withReport: true, compliance: "none", pentestType: ["web"] });

  const next = () => setStep((s) => Math.min(3, s + 1));
  const prev = () => setStep((s) => Math.max(1, s - 1));

  const validStep = useMemo(() => {
    if (step === 1) return Boolean(data.orgName && data.contactName && data.email);
    if (step === 2) return Boolean(data.targets && data.targets.length > 0 && data.pentestType && data.pentestType.length > 0);
    if (step === 3) return true;
    return false;
  }, [step, data]);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const payload = {
        orgName: data.orgName!,
        contactName: data.contactName!,
        email: data.email!,
        phone: data.phone || undefined,
        scopeSummary: data.scopeSummary || "",
        targets: (data.targets || []).map((t) => String(t).trim()).filter(Boolean),
        pentestType: (data.pentestType || []) as PentestType[],
        withReport: Boolean(data.withReport),
        compliance: (data.compliance || "none") as Compliance,
        startDate: data.startDate || undefined,
        ndaUrl: data.ndaUrl || undefined,
        notes: data.notes || undefined,
      };

      const r = await fetch("/api/pentest-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j?.error || `submit failed (${r.status})`);
      }

      const saved: PentestRequest = await r.json();
      onSubmit(saved);

      setStep(1);
      setData({ withReport: true, compliance: "none", pentestType: ["web"] });
    } catch (e: any) {
      alert(e?.message || "failed to submit");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="bg-white border border-slate-200">
      <CardHeader>
        <CardTitle>طلب اختبار اختراق</CardTitle>
      </CardHeader>
      <CardContent>
        <Stepper step={step} steps={["البيانات", "النطاق", "مراجعة"]} />

        {step === 1 && (
          <motion.div variants={fade} initial="hidden" animate="show" className="grid sm:grid-cols-2 gap-4 mt-4">
            <div><Label className="text-slate-700">المنظمة/الشركة</Label><Input placeholder="شركة مثال" value={data.orgName || ""} onChange={(e) => setData({ ...data, orgName: e.target.value })} /></div>
            <div><Label className="text-slate-700">اسم المسؤول</Label><Input placeholder="محمد أحمد" value={data.contactName || ""} onChange={(e) => setData({ ...data, contactName: e.target.value })} /></div>
            <div><Label className="text-slate-700">البريد الإلكتروني</Label><Input placeholder="security@example.com" type="email" value={data.email || ""} onChange={(e) => setData({ ...data, email: e.target.value })} /></div>
            <div><Label className="text-slate-700">الهاتف (اختياري)</Label><Input placeholder="+966.." value={data.phone || ""} onChange={(e) => setData({ ...data, phone: e.target.value })} /></div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div variants={fade} initial="hidden" animate="show" className="grid gap-4 mt-4">
            <div><Label className="text-slate-700">ملخص النطاق</Label><Textarea placeholder="تطبيق ويب (إنتاج + تجارب)، API v2، ٣ عناوين IP عامة، دومين AD واحد..." value={data.scopeSummary || ""} onChange={(e) => setData({ ...data, scopeSummary: e.target.value })} /></div>
            <div><Label className="text-slate-700">الأهداف (سطر لكل هدف — نطاق، CIDR، أو معرف الحزمة)</Label><Textarea placeholder={"app.example.com\napi.example.com\n10.10.0.0/24\ncom.example.mobile"} value={(data.targets || []).join("\n")} onChange={(e) => setData({ ...data, targets: e.target.value.split("\n") })} /></div>
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <Label className="text-slate-700">نوع الاختبار</Label>
                <Select value={(data.pentestType || [])[0]} onValueChange={(v) => setData({ ...data, pentestType: [v as PentestType] })}>
                  <SelectTrigger className="bg-white border-slate-200 text-slate-900"><SelectValue placeholder="اختر" /></SelectTrigger>
                  <SelectContent className="bg-white border-slate-200 text-slate-900">
                    <SelectItem value="web">تطبيق ويب</SelectItem>
                    <SelectItem value="api">واجهة (API)</SelectItem>
                    <SelectItem value="external-network">شبكة خارجية</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div></div>
              <div className="flex items-center gap-3 mt-6">
                <Switch checked={Boolean(data.withReport)} onCheckedChange={(v) => setData({ ...data, withReport: v })} />
                <span className="text-sm text-slate-600">تقرير كامل مع المعالجات</span>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label className="text-slate-700">تاريخ البدء المرغوب</Label><Input type="date" value={data.startDate || ""} onChange={(e) => setData({ ...data, startDate: e.target.value })} /></div>
              <div><Label className="text-slate-700">رابط NDA / مستندات / توثيق API (اختياري)</Label><Input placeholder="https://..." value={data.ndaUrl || ""} onChange={(e) => setData({ ...data, ndaUrl: e.target.value })} /></div>
            </div>
          </motion.div>
        )}

        {step === 3 && (<motion.div variants={fade} initial="hidden" animate="show" className="mt-4"><ReviewCard data={data} /></motion.div>)}

        <div className="mt-6 flex items-center justify-between">
          <div className="text-xs text-slate-500"></div>
          <div className="flex gap-2">
            <Button variant="outline" className="border-slate-200" onClick={prev} disabled={step === 1}>رجوع</Button>
            {step < 3 ? (
              <Button onClick={next} disabled={!validStep}>متابعة <ChevronRight className="mr-2 size-4" /></Button>
            ) : (
              <Button onClick={handleSubmit} disabled={submitting} className="bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">
                {submitting ? <Loader className="ml-2" /> : <CheckIcon className="ml-2" />} إرسال الطلب
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ChevronRight(props: any) { return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>; }
function CheckIcon(props: any) { return <svg {...props} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>; }

function Stepper({ step, steps }: { step: number; steps: string[] }) {
  return (
    <div className="flex items-center gap-3 justify-end">
      {steps.map((label, idx) => {
        const i = idx + 1;
        const active = i === step;
        const done = i < step;
        return (
          <div key={label} className="flex items-center gap-2">
            <div className={`size-6 grid place-items-center rounded-full border ${done ? "bg-green-50 border-green-200" : active ? "bg-blue-50 border-blue-200" : "bg-slate-50 border-slate-200"}`}>
              {done ? <svg className="size-4 text-green-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg> : i}
            </div>
            <span className={`text-xs ${active ? "text-slate-900" : "text-slate-500"}`}>{label}</span>
            {i < steps.length && <div className="mx-2 h-px w-8 bg-slate-200" />}
          </div>
        );
      })}
    </div>
  );
}

function ReviewCard({ data }: { data: Partial<PentestRequest> }) {
  return (
    <Card className="bg-slate-50 border border-slate-200">
      <CardHeader><CardTitle>مراجعة</CardTitle></CardHeader>
      <CardContent className="text-sm text-slate-600 space-y-2">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><div className="text-slate-500">المنظمة</div><div>{data.orgName || "—"}</div></div>
          <div><div className="text-slate-500">التواصل</div><div>{data.contactName || "—"} • {data.email || "—"}</div></div>
          <div><div className="text-slate-500">الأنواع</div><div className="capitalize">{(data.pentestType || []).join(", ") || "—"}</div></div>
          <div><div className="text-slate-500">الامتثال</div><div className="uppercase">{data.compliance || "none"}</div></div>
        </div>
        <Separator className="my-2 bg-slate-200" />
        <div><div className="text-slate-500">النطاق</div><div className="whitespace-pre-wrap">{data.scopeSummary || "—"}</div></div>
        <div><div className="text-slate-500">الأهداف</div><div className="whitespace-pre-wrap">{(data.targets || []).join("\n") || "—"}</div></div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div><div className="text-slate-500">البدء</div><div>{data.startDate || "لاحقًا"}</div></div>
          <div><div className="text-slate-500">تقرير كامل</div><div>{data.withReport ? "نعم" : "لا"}</div></div>
          <div><div className="text-slate-500">NDA</div><div className="truncate">{data.ndaUrl || "—"}</div></div>
        </div>
      </CardContent>
    </Card>
  );
}

function NetworkAuditBrief() {
  const items = [
    { title: "المحيط الخارجي", points: ["سلامة DNS وTLS", "الخدمات المكشوفة", "WAF وتحديد المعدل", "تسريبات الاعتمادات"] },
    { title: "الداخلية وActive Directory", points: ["ثغرات الإعدادات/GPO", "مسارات الحركة الجانبية", "تصعيد الصلاحيات", "خريطة التحصين"] },
    { title: "المخرجات", points: ["نتائج مُقيمة بـCVSS", "ملخص تنفيذي", "رسم مسارات الهجوم", "قائمة معالجة"] },
  ];
  return (
    <div className="grid md:grid-cols-3 gap-4">
      {items.map((it) => (
        <Card key={it.title} className="bg-white border border-slate-200">
          <CardHeader><CardTitle className="capitalize text-right">{it.title}</CardTitle></CardHeader>
          <CardContent>
            <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
              {it.points.map((p) => (<li key={p}>{p}</li>))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function PcTweaksIntake({ onSubmit }: { onSubmit: (d: DeviceIntake) => void }) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Partial<DeviceIntake>>({ urgent: false, deviceType: "laptop", services: [] });

  async function handleSubmit() {
    setLoading(true);
    try {
      const body = {
        customerName: data.customerName || "",
        email: data.email || "",
        deviceType: data.deviceType || "laptop",
        makeModel: data.makeModel || undefined,
        serial: data.serial || undefined,
        issues: (data.issues || []).filter(Boolean),
        services: (data.services || []).filter(Boolean),
        urgent: Boolean(data.urgent),
        dropOffDate: data.dropOffDate || undefined,
        notes: data.notes || undefined,
      };

      const r = await fetch("/api/device-intakes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j?.error || `submit failed (${r.status})`);
      }

      const saved: DeviceIntake = await r.json();
      onSubmit(saved);

      setData({ urgent: false, deviceType: "laptop", services: [] });
    } catch (e: any) {
      alert(e?.message || "failed to submit");
    } finally {
      setLoading(false);
    }
  }

  const allServices = ["إعادة المعجون الحراري","تقليل الجهد/خطة الطاقة","تثبيت نظيف لتعريف بطاقة الرسوميات","تقليل خدمات ويندوز","ضبط برامج وخدمات الإقلاع","التأكد من سلامة BIOS/البرنامج الثابت","تنظيف الغبار","فحص صحة التخزين"];

  return (
    <Card className="bg-white border border-slate-200">
      <CardHeader><CardTitle>نموذج تحسينات الحاسوب والأجهزة</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><Label className="text-slate-700">الاسم</Label><Input placeholder="اسمك" value={data.customerName || ""} onChange={(e) => setData({ ...data, customerName: e.target.value })} /></div>
          <div><Label className="text-slate-700">البريد الإلكتروني</Label><Input placeholder="you@example.com" value={data.email || ""} onChange={(e) => setData({ ...data, email: e.target.value })} /></div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <Label className="text-slate-700">الجهاز</Label>
            <Select value={data.deviceType} onValueChange={(v) => setData({ ...data, deviceType: v })}>
              <SelectTrigger className="bg-white border-slate-200 text-slate-900"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-white border-slate-200 text-slate-900">
                <SelectItem value="laptop">حاسوب محمول</SelectItem>
                <SelectItem value="desktop">حاسوب مكتبي</SelectItem>
                <SelectItem value="other">أخرى</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div><Label className="text-slate-700">الطراز/الموديل</Label><Input placeholder="Lenovo Legion 5" value={data.makeModel || ""} onChange={(e) => setData({ ...data, makeModel: e.target.value })} /></div>
          <div><Label className="text-slate-700">الرقم التسلسلي (اختياري)</Label><Input placeholder="SN..." value={data.serial || ""} onChange={(e) => setData({ ...data, serial: e.target.value })} /></div>
        </div>
        <div><Label className="text-slate-700">الأعطال (مفصولة بفاصلة)</Label><Input placeholder="اختناق حراري، بطء الإقلاع، ضجيج المروحة" value={(data.issues || []).join(", ")} onChange={(e) => setData({ ...data, issues: e.target.value.split(",").map((s) => s.trim()) })} /></div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div><Label className="text-slate-700">تاريخ البدء المرغوب</Label><Input type="date" value={data.dropOffDate || ""} onChange={(e) => setData({ ...data, dropOffDate: e.target.value })} /></div>
        </div>
        <div><Label className="text-slate-700">ملاحظات</Label><Textarea placeholder="أي طلبات خاصة أو قيود" value={data.notes || ""} onChange={(e) => setData({ ...data, notes: e.target.value })} /></div>
        <div className="flex justify-start">
          <Button onClick={handleSubmit} disabled={loading} className="bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">
            {loading ? <Loader className="ml-2" /> : <CheckIcon className="ml-2" />} إرسال النموذج
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function PricingCards() {
  const tiers = [
    {
      name: "الأساسي",
      price: "3000 ر.س",
      badge: "سنوياً",
      features: [
        "سعة تخزين سحابي 200 جيجابايت",
        "حماية أمن سيبراني أساسية",
        "نسخ احتياطي أسبوعي",
        "دعم عبر البريد الإلكتروني",
        "ملاحظة : اذا كنت تريد خدمة منفصلة مختلفة عن الباقات يرجى التواصل معنا"
      ]
    },
    {
      name: "برو",
      price: "6999 ر.س",
      badge: "سنوياً",
      features: [
        "سعة تخزين سحابي 1000 جيجابايت",
        "حماية متقدمة + فحوصات أمنية دورية",
        "نسخ احتياطي يومي",
        "صيانة أجهزة سطح المكتب",
        "اختبار اختراق خارجي أساسي",
        "دعم 24 ساعة",
        "ملاحظة : اذا كنت تريد خدمة منفصلة مختلفة عن الباقات يرجى التواصل معنا"
      ]
    },
    {
      name: "بريميوم",
      price: "9499 ر.س",
      badge: "سنوياً",
      features: [
        "سعة تخزين 2000 جيجابايت + أرشفة ذكية",
        "حزمة أمن سيبراني كاملة مع مراقبة يومية",
        "اختبارات اختراق شاملة (صندوق أسود/رمادي/أبيض)",
        "صيانة كاملة للأجهزة والشبكات",
        "تقارير أمنية شهرية",
        "دعم مخصص 24/7",
        "ملاحظة : اذا كنت تريد خدمة منفصلة مختلفة عن الباقات يرجى التواصل معنا"
      ]
    }
  ];
  return (
    <div id="pricing" className="grid gap-4 md:grid-cols-3">
      {tiers.map((t) => (
        <Card key={t.name} className="bg-white border border-slate-200">
          <CardHeader><CardTitle className="flex items-center justify-between"><span>{t.name}</span><Badge className="bg-red-100 text-red-700">{t.badge}</Badge></CardTitle></CardHeader>
          <CardContent className="text-sm text-slate-600">
            <div className="text-3xl font-semibold text-slate-900">{t.price}</div>
            <ul className="mt-3 space-y-1">
              {t.features.map((f) => (<li key={f} className="flex items-center gap-2 justify-end"><svg className="size-4 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg> {f}</li>))}
            </ul>
            <Button className="mt-4 w-full bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">اختيار</Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function WhyUs() {
  const items = [
    { icon: <GaugeCircle className="size-5 text-slate-900" />, title: "الهندسة أولًا", desc: "نختبر كالمهاجمين ونكتب كالمهندسين — خطوات إعادة الإنتاج، التصحيحات، والفروقات." },
    { icon: <ListChecks className="size-5 text-slate-900" />, title: "تقارير مدفوعة بالنتائج", desc: "تصنيف CVSS مع قوائم معالجة وجولة إعادة اختبار مضمنة." },
    { icon: <Lock className="size-5 text-slate-900" />, title: "الخصوصية أولًا", desc: "اتفاقية عدم إفشاء افتراضيًا. تقليل البيانات والتعامل بصفر معرفة مع ملفات العميل." },
  ];
  return (
    <div className="grid md:grid-cols-3 gap-4">
      {items.map((it) => (
        <Card key={it.title} className="bg-white border border-slate-200 text-slate-900">
          <CardHeader><CardTitle className="flex items-center gap-2 justify-end">{it.title}{it.icon}</CardTitle></CardHeader>
          <CardContent className="text-sm text-slate-600 text-right">{it.desc}</CardContent>
        </Card>
      ))}
    </div>
  );
}

function Faq() {
  const items = [
    { q: "هل تقدّمون اختبارات صندوق أسود/رمادي/أبيض؟", a: "نعم. لدينا خبرة بجميع الأنواع مع تحقيق تغطية عالية وتمثيل المخاطر الواقعية." },
    { q: "ماذا سنحصل بعد اختبار الاختراق؟", a: "تقرير تقني مع ملخص تنفيذي، شدة وثقل حسب CVSS، خطوات إعادة الإنتاج، والحلول." },
    { q: "هل تحسينات الحاسوب آمنة؟", a: "نلتزم بمواصفات المصنّع، نختبر الحرارات، ونحافظ على تغييرات قابلة للرجوع. نتجنب تعديلات BIOS الخطرة افتراضيًا." },
  ];

  return (
    <section id="faq" className="w-full">
      <Accordion type="single" collapsible className="w-full">
        {items.map((it, i) => (
          <AccordionItem key={i} value={`item-${i}`} className="border-slate-200">
            <AccordionTrigger className="text-right">{it.q}</AccordionTrigger>
            <AccordionContent className="text-slate-600 text-right">{it.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

function ContactUs() {
  return (
    <Card className="bg-white border border-slate-200">
      <CardContent className="py-6">
        <div className="grid sm:grid-cols-3 gap-4 text-slate-700">
          <a href="mailto:reply@tweak-bit.com" className="flex items-center justify-end gap-2">
            <span>reply@tweak-bit.com</span>
            <Mail className="size-5" />
          </a>
          <a href="https://www.instagram.com/tweakbit/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-end gap-2">
            <span>tweakbit</span>
            <Instagram className="size-5" />
          </a>
          <a href="tel:+966569895468" className="flex items-center justify-end gap-2">
            <span>+966569895468</span>
            <Phone className="size-5" />
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-200 mt-16 py-8 text-center text-xs text-slate-500">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2"><Lock className="size-4" /><span>تعزيز | حماية | تحسين</span></div>
          <div className="opacity-70">© {new Date().getFullYear()} TweakBit — جميع الحقوق محفوظة.</div>
          <div className="flex items-center gap-3"><Github className="size-4" /><CreditCard className="size-4" /><Calendar className="size-4" /></div>
        </div>
      </div>
    </footer>
  );
}
