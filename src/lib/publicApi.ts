import type { PublicBusinessType, PublicSalonCatalog, SubscriptionPlan } from "./types.ts";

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

export async function fetchPublicBusinessTypes(): Promise<
  PublicBusinessType[]
> {
  const res = await publicFetch<{ businessTypes: PublicBusinessType[] }>(
    "/api/catalog/business-types",
  );
  return res.businessTypes || [];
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
  const res = await publicFetch<{ id?: string; bookingId?: string }>(
    `/api/public/salons/${encodeURIComponent(input.slug)}/bookings`,
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  return res.bookingId || res.id || "";
}

export interface PublicReview {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  serviceName: string;
  createdAt?: string;
}

export interface PublicPortfolioItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  caption: string;
}

export async function fetchPublicShowcase(slug: string): Promise<{
  reviews: PublicReview[];
  portfolio: PublicPortfolioItem[];
  reviewCount: number;
  averageRating: number;
}> {
  return publicFetch(`/api/public/salons/${encodeURIComponent(slug)}/showcase`);
}

export async function submitPublicReview(
  slug: string,
  input: {
    customerName: string;
    rating: number;
    comment?: string;
    serviceName?: string;
    appointmentId?: string;
    customerPhone?: string;
  },
): Promise<PublicReview> {
  const res = await publicFetch<{ review: PublicReview }>(
    `/api/public/salons/${encodeURIComponent(slug)}/reviews`,
    { method: "POST", body: JSON.stringify(input) },
  );
  return res.review;
}

export async function initiateBookingDepositCheckout(
  slug: string,
  bookingId: string,
  input: {
    salonId: string;
    gateway: "esewa" | "khalti";
    depositAmountNpr: number;
    returnUrl: string;
    cancelUrl?: string;
  },
): Promise<{
  gateway: "esewa" | "khalti";
  amountNpr: number;
  formUrl?: string;
  formFields?: Record<string, string>;
  paymentUrl?: string;
}> {
  return publicFetch(
    `/api/public/salons/${encodeURIComponent(slug)}/bookings/${encodeURIComponent(bookingId)}/deposit-checkout`,
    { method: "POST", body: JSON.stringify(input) },
  );
}

export async function verifyBookingDepositPayment(
  slug: string,
  bookingId: string,
  input: {
    salonId: string;
    gateway: "esewa" | "khalti";
    depositAmountNpr: number;
    data?: string;
    pidx?: string;
  },
): Promise<{ ok: boolean; alreadyVerified: boolean; depositAmountNpr: number; depositReference: string }> {
  return publicFetch(
    `/api/public/salons/${encodeURIComponent(slug)}/bookings/${encodeURIComponent(bookingId)}/deposit-verify`,
    { method: "POST", body: JSON.stringify(input) },
  );
}

export async function resolveDomainSlug(host: string): Promise<string | null> {
  try {
    const res = await publicFetch<{ slug: string | null }>(
      `/api/public/resolve-domain?host=${encodeURIComponent(host)}`,
    );
    return res.slug;
  } catch {
    return null;
  }
}

export async function submitContactInquiry(input: {
  name: string;
  phone: string;
  email?: string;
  businessName?: string;
  businessType?: string;
  subject?: string;
  message: string;
  website?: string;
}): Promise<{ ok: boolean; id: string }> {
  return publicFetch<{ ok: boolean; id: string }>("/api/public/contact", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
