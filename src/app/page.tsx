
"use client";

import React, { useMemo, useReducer, useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck, Lock, Cpu, Network, Scan, GaugeCircle, Wrench, Mail, Phone, Building2,
  ChevronRight, Check, Loader2, Github, Settings, Menu, X, CreditCard, Calendar, Globe, ListChecks, ClipboardList,
} from "lucide-react";
import { v4 as uuid } from "uuid";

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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export type PentestType = "web" | "api" | "mobile" | "external-network" | "internal-network";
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
const initialState: AppState = { pentestQueue: [], deviceQueue: [], themeDark: true };

const fade = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };
const gradientClass = "bg-[radial-gradient(80%_80%_at_50%_0%,#0a0f1c_0%,#05070c_40%,#02040a_90%)]";

export default function TweakBitPage() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className={`min-h-screen ${gradientClass} text-white`}>
      <Header themeDark={state.themeDark} onToggleTheme={() => dispatch({ type: "TOGGLE_THEME" })} onToggleNav={() => setNavOpen(v => !v)} navOpen={navOpen} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-24">
        <Hero />

        <Section title="our services" subtitle="boost | secure | tweak">
          <ServicesGrid />
        </Section>

        <Tabs defaultValue="pentest" className="mt-10">
          <TabsList className="grid grid-cols-3 sm:w-[520px]">
            <TabsTrigger value="pentest" className="capitalize">web & network pentest</TabsTrigger>
            <TabsTrigger value="network" className="capitalize">network audit</TabsTrigger>
            <TabsTrigger value="pc" className="capitalize">pc tweaks & hardware</TabsTrigger>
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

        <Section title="pricing" subtitle="transparent tiers with deliverables">
          <PricingCards />
        </Section>

        <Section title="why tweakbit" subtitle="engineering-first, report-driven, and privacy-centric">
          <WhyUs />
        </Section>

        <Section title="faq" subtitle="quick answers">
          <Faq />
        </Section>

        <Section title="inbox" subtitle="recent requests (local preview)">
          <Inbox pentests={state.pentestQueue} devices={state.deviceQueue} />
        </Section>

        <Section title="get in touch" subtitle="we respond within 1 business day">
          <ContactBlock />
        </Section>
      </main>

      <Footer />
    </div>
  );
}

function Header({ themeDark, onToggleTheme, onToggleNav, navOpen }: { themeDark: boolean; onToggleTheme: () => void; onToggleNav: () => void; navOpen: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-black/40 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="absolute inset-0 blur-xl bg-gradient-to-br from-sky-500/30 to-blue-400/30 rounded-full" />
              <ShieldCheck className="relative size-8 text-sky-400" />
            </div>
            <span className="font-semibold tracking-wide">TweakBit</span>
            <Badge className="ml-2 bg-red-500/20 text-red-300">secure</Badge>
            <Badge className="ml-1 bg-blue-500/20 text-blue-200">boost</Badge>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm text-white/80">
            <a href="#services" className="hover:text-white">Services</a>
            <a href="#pricing" className="hover:text-white">Pricing</a>
            <a href="#contact" className="hover:text-white">Contact</a>
            <a href="#faq" className="hover:text-white">FAQ</a>
            <a href="#inbox" className="hover:text-white">Inbox</a>
          </nav>

          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" className="text-white/70" onClick={onToggleTheme}>
                    <Settings className="mr-2 size-4" /> Theme
                  </Button>
                </TooltipTrigger>
                <TooltipContent>toggle dark / darker</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">
                  <Lock className="mr-2 size-4" /> Client Login
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-zinc-950 border-white/10 text-white">
                <DialogHeader>
                  <DialogTitle>client portal</DialogTitle>
                  <DialogDescription>temporary preview login (no backend)</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 pt-2">
                  <Label htmlFor="email">email</Label>
                  <Input id="email" placeholder="you@company.com" />
                  <Label htmlFor="password">password</Label>
                  <Input id="password" type="password" placeholder="••••••••" />
                  <Button className="mt-2 bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">
                    <Lock className="mr-2 size-4" /> sign in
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
          <div className="md:hidden grid grid-cols-2 gap-4 pb-4 text-sm text-white/80">
            <a href="#services" className="hover:text-white">Services</a>
            <a href="#pricing" className="hover:text-white">Pricing</a>
            <a href="#contact" className="hover:text-white">Contact</a>
            <a href="#faq" className="hover:text-white">FAQ</a>
            <a href="#inbox" className="hover:text-white">Inbox</a>
          </div>
        )}
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 opacity-40">
        <div className="absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-gradient-to-b from-sky-500/40 to-blue-400/30 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <motion.div variants={fade} initial="hidden" animate="show" className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80">
            <Lightning /> <span>boost</span> <span className="opacity-50">•</span> <Lock className="size-3" /> <span>secure</span> <span className="opacity-50">•</span> <Wrench className="size-3" /> <span>tweak</span>
          </div>
          <h1 className="mt-4 text-3xl sm:text-5xl md:text-6xl font-semibold leading-tight">
            TweakBit: <span className="text-sky-400">Web & Network Pentesting</span> + <span className="text-blue-300">PC Tweaks</span>
          </h1>
          <p className="mt-4 text-white/70 max-w-2xl mx-auto">
            engineering-first security assessments and performance tuning. from web/app/api pentests to network audits and hardware-level optimizations — one portal.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <a href="#services">
              <Button size="lg" className="bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">
                <Scan className="mr-2 size-5" /> Explore Services
              </Button>
            </a>
            <a href="#contact">
              <Button size="lg" variant="outline" className="border-white/20 text-white/90 hover:bg-white/10">
                <Mail className="mr-2 size-5" /> Get a Quote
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
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-yellow-300">
      <path d="M13 2L3 14h7l-1 8L21 10h-7l-1-8z" fill="currentColor" />
    </svg>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  const anchor = title.toLowerCase().split(" ")[0];
  return (
    <section id={anchor} className="scroll-mt-20 mt-12">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold capitalize">{title}</h2>
          {subtitle && <p className="text-sm text-white/60">{subtitle}</p>}
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function ServicesGrid() {
  const services = [
    { title: "Web Application Pentest", icon: <ShieldCheck className="size-5" />, desc: "owasp top 10 • sdlc code review • authenticated & unauthenticated flows • report with cvss and fixes", pills: ["OWASP", "CVSS", "Report"] },
    { title: "API / Mobile Pentest", icon: <ClipboardList className="size-5" />, desc: "rest/graphql • oauth • jwt • device interception & mitm • mobile app attack surface", pills: ["OAuth", "JWT", "Mobile"] },
    { title: "Network Audit", icon: <Network className="size-5" />, desc: "external perimeter • internal lateral movement • ad misconfig • hardening plan", pills: ["AD", "Perimeter", "Hardening"] },
    { title: "PC Tweaks & Hardware", icon: <Cpu className="size-5" />, desc: "hardware diagnostics • thermal & power tuning • windows debloat • driver & bios sanity checks", pills: ["Thermals", "Drivers", "Power"] },
  ];

  return (
    <div id="services" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {services.map((s) => (
        <Card key={s.title} className="bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white/90">
              <span className="rounded-xl bg-gradient-to-r from-sky-500/20 to-blue-400/20 p-2 text-sky-300">{s.icon}</span>
              {s.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-white/70">
            <p>{s.desc}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {s.pills.map((p) => (
                <Badge key={p} className="bg-white/10 text-white/70">{p}</Badge>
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
    await new Promise((r) => setTimeout(r, 900));
    const payload: PentestRequest = {
      id: uuid(),
      orgName: data.orgName!, contactName: data.contactName!, email: data.email!,
      phone: data.phone, scopeSummary: data.scopeSummary || "",
      targets: (data.targets || []).map((t) => t.trim()).filter(Boolean),
      pentestType: (data.pentestType || []) as ("web" | "api" | "mobile" | "external-network" | "internal-network")[],
      withReport: Boolean(data.withReport),
      compliance: (data.compliance || "none") as Compliance,
      startDate: data.startDate, ndaUrl: data.ndaUrl, notes: data.notes,
      createdAt: new Date().toISOString(),
    };
    onSubmit(payload);
    setSubmitting(false);
    setStep(1);
    setData({ withReport: true, compliance: "none", pentestType: ["web"] });
  }

  return (
    <Card className="bg-white/5 border-white/10">
      <CardHeader>
        <CardTitle>pentest request</CardTitle>
      </CardHeader>
      <CardContent>
        <Stepper step={step} steps={["contact", "scope", "review"]} />

        {step === 1 && (
          <motion.div variants={fade} initial="hidden" animate="show" className="grid sm:grid-cols-2 gap-4 mt-4">
            <div><Label>organization</Label><Input placeholder="acme inc." value={data.orgName || ""} onChange={(e) => setData({ ...data, orgName: e.target.value })} /></div>
            <div><Label>contact name</Label><Input placeholder="john doe" value={data.contactName || ""} onChange={(e) => setData({ ...data, contactName: e.target.value })} /></div>
            <div><Label>email</Label><Input placeholder="security@acme.com" type="email" value={data.email || ""} onChange={(e) => setData({ ...data, email: e.target.value })} /></div>
            <div><Label>phone (optional)</Label><Input placeholder="+966.." value={data.phone || ""} onChange={(e) => setData({ ...data, phone: e.target.value })} /></div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div variants={fade} initial="hidden" animate="show" className="grid gap-4 mt-4">
            <div><Label>scope summary</Label><Textarea placeholder="web app (prod + staging), api v2, 3 public ips, 1 ad domain..." value={data.scopeSummary || ""} onChange={(e) => setData({ ...data, scopeSummary: e.target.value })} /></div>
            <div><Label>targets (one per line — domain, cidr, or bundle id)</Label><Textarea placeholder={"app.acme.com\napi.acme.com\n10.10.0.0/24\ncom.acme.mobile"} value={(data.targets || []).join("\n")} onChange={(e) => setData({ ...data, targets: e.target.value.split("\n") })} /></div>
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <Label>pentest type</Label>
                <Select value={(data.pentestType || [])[0]} onValueChange={(v) => setData({ ...data, pentestType: [v as PentestType] })}>
                  <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="select" /></SelectTrigger>
                  <SelectContent className="bg-zinc-950 border-white/10 text-white">
                    <SelectItem value="web">web app</SelectItem>
                    <SelectItem value="api">api</SelectItem>
                    <SelectItem value="mobile">mobile</SelectItem>
                    <SelectItem value="external-network">external network</SelectItem>
                    <SelectItem value="internal-network">internal network</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>compliance</Label>
                <Select value={data.compliance} onValueChange={(v) => setData({ ...data, compliance: v as Compliance })}>
                  <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="none" /></SelectTrigger>
                  <SelectContent className="bg-zinc-950 border-white/10 text-white">
                    <SelectItem value="none">none</SelectItem>
                    <SelectItem value="iso27001">iso 27001</SelectItem>
                    <SelectItem value="pci-dss">pci dss</SelectItem>
                    <SelectItem value="nist">nist 800-53</SelectItem>
                    <SelectItem value="soc2">soc 2</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-3 mt-6">
                <Switch checked={Boolean(data.withReport)} onCheckedChange={(v) => setData({ ...data, withReport: v })} />
                <span className="text-sm text-white/80">full report with remediation</span>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label>desired start date</Label><Input type="date" value={data.startDate || ""} onChange={(e) => setData({ ...data, startDate: e.target.value })} /></div>
              <div><Label>NDA / doc link (optional)</Label><Input placeholder="https://..." value={data.ndaUrl || ""} onChange={(e) => setData({ ...data, ndaUrl: e.target.value })} /></div>
            </div>
          </motion.div>
        )}

        {step === 3 && (<motion.div variants={fade} initial="hidden" animate="show" className="mt-4"><ReviewCard data={data} /></motion.div>)}

        <div className="mt-6 flex items-center justify-between">
          <div className="text-xs text-white/50">no live data is sent in this preview.</div>
          <div className="flex gap-2">
            <Button variant="outline" className="border-white/20" onClick={prev} disabled={step === 1}>back</Button>
            {step < 3 ? (
              <Button onClick={next} disabled={!validStep}>continue <ChevronRight className="ml-2 size-4" /></Button>
            ) : (
              <Button onClick={handleSubmit} disabled={submitting} className="bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">
                {submitting ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Check className="mr-2 size-4" />} submit request
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Stepper({ step, steps }: { step: number; steps: string[] }) {
  return (
    <div className="flex items-center gap-3">
      {steps.map((label, idx) => {
        const i = idx + 1;
        const active = i === step;
        const done = i < step;
        return (
          <div key={label} className="flex items-center gap-2">
            <div className={`size-6 grid place-items-center rounded-full border ${done ? "bg-green-500/20 border-green-500/30" : active ? "bg-blue-500/20 border-blue-500/30" : "bg-white/5 border-white/10"}`}>
              {done ? <Check className="size-4 text-green-300" /> : i}
            </div>
            <span className={`text-xs ${active ? "text-white" : "text-white/60"}`}>{label}</span>
            {i < steps.length && <div className="mx-2 h-px w-8 bg-white/10" />}
          </div>
        );
      })}
    </div>
  );
}

function ReviewCard({ data }: { data: Partial<PentestRequest> }) {
  return (
    <Card className="bg-black/30 border-white/10">
      <CardHeader><CardTitle>review</CardTitle></CardHeader>
      <CardContent className="text-sm text-white/80 space-y-2">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><div className="text-white/50">organization</div><div>{data.orgName || "—"}</div></div>
          <div><div className="text-white/50">contact</div><div>{data.contactName || "—"} • {data.email || "—"}</div></div>
          <div><div className="text-white/50">types</div><div className="capitalize">{(data.pentestType || []).join(", ") || "—"}</div></div>
          <div><div className="text-white/50">compliance</div><div className="uppercase">{data.compliance || "none"}</div></div>
        </div>
        <Separator className="my-2 bg-white/10" />
        <div><div className="text-white/50">scope</div><div className="whitespace-pre-wrap">{data.scopeSummary || "—"}</div></div>
        <div><div className="text-white/50">targets</div><div className="whitespace-pre-wrap">{(data.targets || []).join("\\n") || "—"}</div></div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div><div className="text-white/50">start</div><div>{data.startDate || "tbd"}</div></div>
          <div><div className="text-white/50">full report</div><div>{data.withReport ? "yes" : "no"}</div></div>
          <div><div className="text-white/50">nda</div><div className="truncate">{data.ndaUrl || "—"}</div></div>
        </div>
      </CardContent>
    </Card>
  );
}

function NetworkAuditBrief() {
  const items = [
    { title: "external perimeter", points: ["dns & tls hygiene", "exposed services", "waf & rate limiting", "credential leaks"] },
    { title: "internal & ad", points: ["misconfig / gpo gaps", "lateral movement paths", "privilege escalation", "hardening map"] },
    { title: "deliverables", points: ["cvss-scored findings", "executive summary", "attack path graph", "remediation checklist"] },
  ];
  return (
    <div className="grid md:grid-cols-3 gap-4">
      {items.map((it) => (
        <Card key={it.title} className="bg-white/5 border-white/10">
          <CardHeader><CardTitle className="capitalize">{it.title}</CardTitle></CardHeader>
          <CardContent>
            <ul className="list-disc list-inside text-sm text-white/70 space-y-1">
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
    await new Promise((r) => setTimeout(r, 800));
    onSubmit({
      id: uuid(),
      customerName: data.customerName || "",
      email: data.email || "",
      deviceType: data.deviceType || "laptop",
      makeModel: data.makeModel, serial: data.serial,
      issues: (data.issues || []).filter(Boolean),
      services: (data.services || []).filter(Boolean),
      urgent: Boolean(data.urgent),
      dropOffDate: data.dropOffDate, notes: data.notes,
      createdAt: new Date().toISOString(),
    });
    setLoading(false);
    setData({ urgent: false, deviceType: "laptop", services: [] });
  }

  const allServices = ["thermal repaste","undervolt / power plan","gpu driver clean install","windows debloat","startup & services tune","firmware / bios sanity","dust cleaning","storage health check"];

  return (
    <Card className="bg-white/5 border-white/10">
      <CardHeader><CardTitle>pc tweaks & hardware intake</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><Label>name</Label><Input placeholder="your name" value={data.customerName || ""} onChange={(e) => setData({ ...data, customerName: e.target.value })} /></div>
          <div><Label>email</Label><Input placeholder="you@example.com" value={data.email || ""} onChange={(e) => setData({ ...data, email: e.target.value })} /></div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <Label>device</Label>
            <Select value={data.deviceType} onValueChange={(v) => setData({ ...data, deviceType: v })}>
              <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-zinc-950 border-white/10 text-white">
                <SelectItem value="laptop">laptop</SelectItem>
                <SelectItem value="desktop">desktop</SelectItem>
                <SelectItem value="workstation">workstation</SelectItem>
                <SelectItem value="other">other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div><Label>make / model</Label><Input placeholder="lenovo legion 5" value={data.makeModel || ""} onChange={(e) => setData({ ...data, makeModel: e.target.value })} /></div>
          <div><Label>serial (optional)</Label><Input placeholder="sn..." value={data.serial || ""} onChange={(e) => setData({ ...data, serial: e.target.value })} /></div>
        </div>
        <div><Label>issues (comma separated)</Label><Input placeholder="thermal throttling, slow boot, noisy fan" value={(data.issues || []).join(", ")} onChange={(e) => setData({ ...data, issues: e.target.value.split(",").map((s) => s.trim()) })} /></div>
        <div>
          <Label>requested services</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {allServices.map((s) => {
              const selected = (data.services || []).includes(s);
              return (
                <Button key={s} type="button" variant={selected ? "default" : "outline"} className={selected ? "bg-gradient-to-r from-sky-500 to-blue-400 text-black border-none" : "border-white/20"} onClick={() => {
                  const cur = new Set(data.services || []);
                  if (cur.has(s)) cur.delete(s); else cur.add(s);
                  setData({ ...data, services: Array.from(cur) });
                }}>
                  {selected && <Check className="mr-2 size-4" />} {s}
                </Button>
              );
            })}
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="flex items-center gap-3"><Switch checked={Boolean(data.urgent)} onCheckedChange={(v) => setData({ ...data, urgent: v })} /><span className="text-sm text-white/80">urgent</span></div>
          <div><Label>drop-off date</Label><Input type="date" value={data.dropOffDate || ""} onChange={(e) => setData({ ...data, dropOffDate: e.target.value })} /></div>
        </div>
        <div><Label>notes</Label><Textarea placeholder="any special requests or constraints" value={data.notes || ""} onChange={(e) => setData({ ...data, notes: e.target.value })} /></div>
        <div className="flex justify-end">
          <Button onClick={handleSubmit} disabled={loading} className="bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">
            {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Check className="mr-2 size-4" />} submit intake
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function PricingCards() {
  const tiers = [
    { name: "Starter Pentest", price: "$2,950", badge: "best for small apps", features: ["up to 3 targets", "authenticated & unauthenticated", "10 findings remediated", "executive summary"] },
    { name: "Network Audit", price: "$3,750", badge: "per site / vpc", features: ["external + internal sample", "ad review", "hardening checklist", "attack path graph"] },
    { name: "PC Boost", price: "$149", badge: "per device", features: ["thermal & power tune", "driver cleanup", "windows debloat", "30-day support"] },
  ];
  return (
    <div id="pricing" className="grid gap-4 md:grid-cols-3">
      {tiers.map((t) => (
        <Card key={t.name} className="bg-white/5 border-white/10">
          <CardHeader><CardTitle className="flex items-center justify-between"><span>{t.name}</span><Badge className="bg-red-500/20 text-red-300">{t.badge}</Badge></CardTitle></CardHeader>
          <CardContent className="text-sm text-white/80">
            <div className="text-3xl font-semibold text-white">{t.price}</div>
            <ul className="mt-3 space-y-1">
              {t.features.map((f) => (<li key={f} className="flex items-center gap-2"><Check className="size-4 text-green-300" /> {f}</li>))}
            </ul>
            <Button className="mt-4 w-full bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">Select</Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function WhyUs() {
  const items = [
    { icon: <GaugeCircle className="size-5" />, title: "engineering-first", desc: "we test like attackers and write like engineers — reproductions, patches, and diffs." },
    { icon: <ListChecks className="size-5" />, title: "report-driven", desc: "cvss-scored findings with remediation checklists and retest round included." },
    { icon: <Lock className="size-5" />, title: "privacy-centric", desc: "nda by default. data minimization and zero-knowledge handling for client artifacts." },
  ];
  return (
    <div className="grid md:grid-cols-3 gap-4">
      {items.map((it) => (
        <Card key={it.title} className="bg-white/5 border-white/10">
          <CardHeader><CardTitle className="flex items-center gap-2">{it.icon} {it.title}</CardTitle></CardHeader>
          <CardContent className="text-sm text-white/80">{it.desc}</CardContent>
        </Card>
      ))}
    </div>
  );
}

function Faq() {
  const items = [
    { q: "do you do black-box and gray-box?", a: "yes. we prefer gray-box to maximize coverage while reflecting real risks." },
    { q: "what do we get after a pentest?", a: "a technical report with executive summary, severity & cvss, steps to reproduce, and fixes." },
    { q: "is pc tweaking safe?", a: "we keep within vendor specs, test thermals, and keep reversible changes. we avoid risky bios mods by default." },
  ];

  return (
    <section id="faq" className="w-full">
    <Accordion type="single" collapsible className="w-full">
      {items.map((it, i) => (
        <AccordionItem key={i} value={`item-${i}`} className="border-white/10">
          <AccordionTrigger className="text-left">{it.q}</AccordionTrigger>
          <AccordionContent className="text-white/80">{it.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
    </section>
  );
}

function Inbox({ pentests, devices }: { pentests: PentestRequest[]; devices: DeviceIntake[] }) {
  return (
    <div id="inbox" className="grid lg:grid-cols-2 gap-4">
      <Card className="bg-white/5 border-white/10">
        <CardHeader><CardTitle className="flex items-center gap-2"><ShieldCheck className="size-5" /> pentest requests</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {pentests.length === 0 && <div className="text-sm text-white/60">no requests yet.</div>}
          {pentests.map((p) => (
            <div key={p.id} className="rounded-lg border border-white/10 p-3">
              <div className="text-sm text-white/90 font-medium">{p.orgName} — {p.contactName} ({p.email})</div>
              <div className="text-xs text-white/60">{new Date(p.createdAt).toLocaleString()}</div>
              <div className="mt-2 text-sm text-white/80 capitalize">types: {p.pentestType.join(", ")}</div>
              <div className="text-xs text-white/60 truncate">targets: {p.targets.join(", ")}</div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="bg-white/5 border-white/10">
        <CardHeader><CardTitle className="flex items-center gap-2"><Cpu className="size-5" /> device intakes</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {devices.length === 0 && <div className="text-sm text-white/60">no devices yet.</div>}
          {devices.map((d) => (
            <div key={d.id} className="rounded-lg border border-white/10 p-3">
              <div className="text-sm text-white/90 font-medium">{d.customerName} — {d.deviceType}</div>
              <div className="text-xs text-white/60">{new Date(d.createdAt).toLocaleString()}</div>
              <div className="mt-2 text-sm text-white/80">services: {d.services.join(", ") || "—"}</div>
              <div className="text-xs text-white/60 truncate">issues: {d.issues.join(", ") || "—"}</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function ContactBlock() {
  return (
    <Card id="contact" className="bg-white/5 border-white/10">
      <CardHeader><CardTitle>contact</CardTitle></CardHeader>
      <CardContent className="grid md:grid-cols-3 gap-6 items-start">
        <div className="space-y-3 text-white/80">
          <div className="flex items-center gap-2"><Mail className="size-4 text-sky-300" /> hello@tweakbit.sa</div>
          <div className="flex items-center gap-2"><Phone className="size-4 text-sky-300" /> +966 5X XXX XXXX</div>
          <div className="flex items-center gap-2"><Building2 className="size-4 text-sky-300" /> Jeddah / Riyadh</div>
          <div className="flex items-center gap-2"><Globe className="size-4 text-sky-300" /> tweakbit.sa</div>
        </div>
        <div className="md:col-span-2">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><Label>name</Label><Input placeholder="your name" /></div>
            <div><Label>email</Label><Input placeholder="you@example.com" /></div>
            <div className="sm:col-span-2"><Label>message</Label><Textarea placeholder="tell us what you need" /></div>
          </div>
          <Button className="mt-4 bg-gradient-to-r from-sky-500 to-blue-400 text-black font-semibold">send message</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10 mt-16 py-8 text-center text-xs text-white/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2"><Lock className="size-4" /><span>BOOST | SECURE | TWEAK</span></div>
          <div className="opacity-70">© {new Date().getFullYear()} TweakBit — all rights reserved.</div>
          <div className="flex items-center gap-3"><Github className="size-4" /><CreditCard className="size-4" /><Calendar className="size-4" /></div>
        </div>
      </div>
    </footer>
  );
}
