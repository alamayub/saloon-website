import type { PublicSalonCatalog, SubscriptionPlan } from "./types.ts";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/+$/,
  "",
);

export const DASHBOARD_URL = (
  import.meta.env.VITE_DASHBOARD_URL || "http://localhost:3000"
).replace(/\/+$/, "");

async function publicFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(init?.headers || {}),
    },
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new Error(
      data.error || data.message || `Request failed (HTTP ${res.status}).`,
    );
  }
  return data as T;
}

export async function fetchPublicSubscriptionPlans(): Promise<
  SubscriptionPlan[]
> {
  const res = await publicFetch<{ plans: SubscriptionPlan[] }>(
    "/api/public/plans",
  );
  return res.plans;
}

export async function fetchPublicSalonCatalog(
  slug: string,
): Promise<PublicSalonCatalog | null> {
  try {
    const res = await publicFetch<{ catalog: PublicSalonCatalog | null }>(
      `/api/public/salons/${encodeURIComponent(slug)}`,
    );
    return res.catalog;
  } catch (err) {
    if (
      err instanceof Error &&
      err.message.toLowerCase().includes("not found")
    ) {
      return null;
    }
    throw err;
  }
}

export async function fetchPublicAvailability(
  slug: string,
  branchId: string,
  date: string,
): Promise<{
  appointments: {
    staffId: string;
    startMinutes: number;
    endMinutes: number;
    status: string;
  }[];
  holidays: { branchId: string; date: string; name: string }[];
  leaves: {
    memberId: string;
    startDate: string;
    endDate: string;
    status: string;
  }[];
}> {
  const qs = new URLSearchParams({ branchId, date }).toString();
  return publicFetch(
    `/api/public/salons/${encodeURIComponent(slug)}/availability?${qs}`,
  );
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function minutesToTime(total: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, total));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function getTodayIsoKathmandu(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export async function submitOnlineBookingRequest(input: {
  salonId: string;
  slug: string;
  branchId: string;
  branchName: string;
  serviceIds: string[];
  serviceNames: string[];
  preferredStaffId: string;
  preferredStaffName: string;
  date: string;
  preferredTime: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  whatsappConsent: boolean;
  estimatedDurationMinutes: number;
  estimatedPriceNpr: number;
}): Promise<string> {
  return createPublicOnlineBooking(input);
}

export async function createPublicOnlineBooking(input: {
  salonId: string;
  slug: string;
  branchId: string;
  branchName: string;
  serviceIds: string[];
  serviceNames: string[];
  preferredStaffId: string;
  preferredStaffName: string;
  date: string;
  preferredTime: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  whatsappConsent: boolean;
  estimatedDurationMinutes: number;
  estimatedPriceNpr: number;
}): Promise<string> {
  const res = await publicFetch<{ id: string }>(
    `/api/public/salons/${encodeURIComponent(input.slug)}/bookings`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  return res.id;
}
