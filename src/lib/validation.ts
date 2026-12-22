import { z } from "zod";
import type { Timestamp } from "./types.ts";

export const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const PHONE_PATTERN = /^\+?[0-9\s\-()]{7,20}$/;

export function slugifySalonName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export const salonCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters.")
    .max(140),
  slug: z
    .string()
    .trim()
    .min(2, "Booking URL slug must be at least 2 characters.")
    .max(80)
    .regex(
      SLUG_PATTERN,
      "Use lowercase letters, numbers, and single hyphens only.",
    ),
  businessType: z.enum([
    "salon",
    "spa",
    "beauty_parlour",
    "barbershop",
    "nail_studio",
    "makeup_studio",
    "unisex_salon",
    "both",
    "other",
  ]),
  description: z.string().trim().max(600),
  contactPhone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number (e.g. +977 98XXXXXXXX).")
    .max(24)
    .regex(
      PHONE_PATTERN,
      "Enter a valid Nepalese or international phone number.",
    ),
  contactEmail: z
    .string()
    .trim()
    .max(180)
    .refine(
      (v) => v === "" || z.string().email().safeParse(v).success,
      "Enter a valid email address.",
    ),
  address: z.string().trim().max(240),
  city: z.string().trim().max(80),
  province: z.string().trim().max(80),
  website: z
    .string()
    .trim()
    .max(240)
    .refine(
      (v) => v === "" || /^https?:\/\/.+/i.test(v),
      "Include https:// or http:// for website links.",
    ),
});

export const branchSchema = z.object({
  name: z.string().trim().min(2, "Branch name is required.").max(120),
  address: z.string().trim().max(240),
  city: z.string().trim().max(80),
  phone: z.string().trim().max(24),
  openingTime: z.string().trim().min(4).max(10),
  closingTime: z.string().trim().min(4).max(10),
  isPrimary: z.boolean(),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "Service name is required.").max(120),
  category: z.string().trim().min(2).max(60),
  durationMinutes: z
    .number()
    .int()
    .min(5, "Minimum 5 minutes.")
    .max(600, "Maximum 600 minutes."),
  priceNpr: z.number().min(0, "Price cannot be negative.").max(1000000),
  description: z.string().trim().max(400),
});

export const staffInviteSchema = z.object({
  fullName: z.string().trim().min(2, "Staff name is required.").max(120),
  email: z
    .string()
    .trim()
    .max(180)
    .refine(
      (v) => v === "" || z.string().email().safeParse(v).success,
      "Enter a valid email address.",
    ),
  phone: z.string().trim().max(24),
  role: z.enum(["manager", "receptionist", "staff"]),
  title: z.string().trim().max(80),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required.").max(120),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number is required.")
    .max(24)
    .regex(PHONE_PATTERN, "Enter a valid phone number (e.g. +977 98XXXXXXXX)."),
  email: z
    .string()
    .trim()
    .max(180)
    .refine(
      (v) => v === "" || z.string().email().safeParse(v).success,
      "Enter a valid email address.",
    )
    .optional(),
});

export const customerSchema = z.object({
  fullName: z.string().trim().min(1, "Customer name is required.").max(120),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number is required.")
    .max(24)
    .regex(PHONE_PATTERN, "Enter a valid phone number (e.g. +977 98XXXXXXXX)."),
  email: z
    .string()
    .trim()
    .max(180)
    .refine(
      (v) => v === "" || z.string().email().safeParse(v).success,
      "Enter a valid email address.",
    )
    .optional()
    .default(""),
});

export const platformSettingsSchema = z.object({
  platformName: z.string().trim().min(2).max(100),
  supportEmail: z
    .string()
    .trim()
    .email("Enter a valid support email.")
    .max(180),
  supportPhone: z.string().trim().max(24),
  trialDays: z.number().int().min(0).max(365),
});

export const subscriptionPlanSchema = z.object({
  name: z.string().trim().min(2).max(60),
  audience: z.string().trim().min(2).max(100),
  monthlyPriceNpr: z.number().min(0).max(500000),
  yearlyPriceNpr: z.number().min(0).max(5000000),
  maxBranches: z.number().int().min(1).max(500),
  maxStaff: z.number().int().min(1).max(5000),
  whatsappAutomation: z.boolean(),
  advancedReports: z.boolean(),
  prioritySupport: z.boolean(),
  isActive: z.boolean(),
});

export function formatNpr(amount: number): string {
  return `रु ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;
}

export function toDateObject(
  ts: Timestamp | Date | null | undefined,
): Date | null {
  if (!ts) return null;
  if (ts instanceof Date) return Number.isNaN(ts.getTime()) ? null : ts;
  if (typeof ts === "string") {
    const d = new Date(ts);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof ts === "object") {
    if (typeof ts.toDate === "function") {
      const d = ts.toDate();
      return d instanceof Date && !Number.isNaN(d.getTime()) ? d : null;
    }
    if (typeof ts.seconds === "number") {
      const d = new Date(ts.seconds * 1000);
      return Number.isNaN(d.getTime()) ? null : d;
    }
  }
  return null;
}

export function timestampToMillis(
  ts: Timestamp | Date | null | undefined,
): number {
  const d = toDateObject(ts);
  return d ? d.getTime() : 0;
}

export function formatDateKathmandu(
  ts: Timestamp | Date | null | undefined,
): string {
  const date = toDateObject(ts);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kathmandu",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function safeUrl(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:")
      return parsed.toString();
    return null;
  } catch {
    return null;
  }
}

export const holidaySchema = z.object({
  branchId: z.string().trim().min(1, "Select a branch.").max(128),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  name: z.string().trim().min(2, "Holiday name is required.").max(120),
});

export const serviceCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(60),
  description: z.string().trim().max(240),
  isActive: z.boolean(),
});

export const branchServiceOverrideSchema = z.object({
  branchId: z.string().trim().min(1).max(128),
  serviceId: z.string().trim().min(1).max(128),
  priceNpr: z.number().min(0).max(1000000),
  isAvailable: z.boolean(),
});

export const staffLeaveSchema = z
  .object({
    memberId: z.string().trim().min(1, "Select a staff member.").max(128),
    staffName: z.string().trim().min(1).max(120),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid start date."),
    endDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid end date."),
    reason: z.string().trim().max(240),
    status: z.enum(["approved", "pending", "cancelled"]),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "End date cannot be earlier than start date.",
    path: ["endDate"],
  });

export function formatIsoDateDisplay(iso: string): string {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function makeSafeId(_prefix?: string): string {
  const random =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 16)
      : Math.random().toString(36).slice(2, 12);
  return random.replace(/[^a-zA-Z0-9_\-]/g, "");
}
