import { z } from "zod";


export const pentestType = z.enum([
"web",
"api",
"mobile",
"external-network",
"internal-network",
]);


export const compliance = z.enum([
"none",
"iso27001",
"pci-dss",
"nist",
"soc2",
]);


export const pentestRequestSchema = z.object({
id: z.string().optional(),
orgName: z.string().min(2),
contactName: z.string().min(2),
email: z.string().email(),
phone: z.string().optional().nullable(),
scopeSummary: z.string().default(""),
targets: z.array(z.string().min(1)).nonempty(),
pentestType: z.array(pentestType).nonempty(),
withReport: z.boolean().default(true),
compliance: compliance,
startDate: z.string().optional().nullable(),
ndaUrl: z.string().url().optional().nullable(),
notes: z.string().optional().nullable(),
createdAt: z.string().optional(),
});


export const deviceIntakeSchema = z.object({
id: z.string().optional(),
customerName: z.string().min(1),
email: z.string().email(),
deviceType: z.string().min(1),
makeModel: z.string().optional().nullable(),
serial: z.string().optional().nullable(),
issues: z.array(z.string()).default([]),
services: z.array(z.string()).default([]),
urgent: z.boolean().default(false),
dropOffDate: z.string().optional().nullable(),
notes: z.string().optional().nullable(),
});