import type {
  Permission,
  PlanId,
  SalonRole,
  SubscriptionPlan,
} from "./types.ts";

export const BOOTSTRAPPED_ADMIN_EMAIL = "alamayub000@gmail.com";

export const NEPAL_PROVINCES = [
  "Koshi Province",
  "Madhesh Province",
  "Bagmati Province",
  "Gandaki Province",
  "Lumbini Province",
  "Karnali Province",
  "Sudurpashchim Province",
] as const;

export const SERVICE_CATEGORIES = [
  "Haircut & Styling",
  "Hair Coloring",
  "Hair Spa & Treatment",
  "Facial & Skincare",
  "Manicure & Pedicure",
  "Massage & Body Spa",
  "Bridal & Makeup",
  "Grooming",
] as const;

export const WEEK_DAYS = [
  { key: "sun", label: "Sunday" },
  { key: "mon", label: "Monday" },
  { key: "tue", label: "Tuesday" },
  { key: "wed", label: "Wednesday" },
  { key: "thu", label: "Thursday" },
  { key: "fri", label: "Friday" },
  { key: "sat", label: "Saturday" },
] as const;

export function buildDefaultWeeklySchedule(start = "09:00", end = "20:00") {
  return {
    sun: { isOpen: true, start, end },
    mon: { isOpen: true, start, end },
    tue: { isOpen: true, start, end },
    wed: { isOpen: true, start, end },
    thu: { isOpen: true, start, end },
    fri: { isOpen: true, start, end },
    sat: { isOpen: false, start, end },
  };
}

export const COUNTRY_CURRENCY_OPTIONS: ReadonlyArray<{
  country: string;
  countryCode: string;
  currency: string;
  symbol: string;
  locale: string;
}> = [
  { country: "Nepal", countryCode: "+977", currency: "NPR", symbol: "रु", locale: "en-IN" },
  { country: "India", countryCode: "+91", currency: "INR", symbol: "₹", locale: "en-IN" },
  { country: "United States", countryCode: "+1", currency: "USD", symbol: "$", locale: "en-US" },
  { country: "United Kingdom", countryCode: "+44", currency: "GBP", symbol: "£", locale: "en-GB" },
  { country: "European Union", countryCode: "+49", currency: "EUR", symbol: "€", locale: "en-IE" },
  { country: "Australia", countryCode: "+61", currency: "AUD", symbol: "A$", locale: "en-AU" },
  { country: "Canada", countryCode: "+1", currency: "CAD", symbol: "C$", locale: "en-CA" },
  { country: "United Arab Emirates", countryCode: "+971", currency: "AED", symbol: "AED", locale: "en-US" },
  { country: "Qatar", countryCode: "+974", currency: "QAR", symbol: "QAR", locale: "en-US" },
  { country: "Saudi Arabia", countryCode: "+966", currency: "SAR", symbol: "SAR", locale: "en-US" },
  { country: "Singapore", countryCode: "+65", currency: "SGD", symbol: "S$", locale: "en-SG" },
  { country: "Malaysia", countryCode: "+60", currency: "MYR", symbol: "RM", locale: "en-MY" },
  { country: "Japan", countryCode: "+81", currency: "JPY", symbol: "¥", locale: "ja-JP" },
];

export function getCurrencyMeta(currency?: string): {
  currency: string;
  symbol: string;
  locale: string;
} {
  const code = (currency || "NPR").trim().toUpperCase();
  const match = COUNTRY_CURRENCY_OPTIONS.find((entry) => entry.currency === code);
  if (match) {
    return { currency: match.currency, symbol: match.symbol, locale: match.locale };
  }
  return { currency: code || "NPR", symbol: code || "NPR", locale: "en-US" };
}

export const ROLE_PERMISSIONS: Record<SalonRole, Permission[]> = {
  owner: [
    "salon.manage",
    "services.manage",
    "staff.manage",
    "appointments.manage",
    "appointments.own",
    "customers.manage",
    "invoices.manage",
    "whatsapp.manage",
    "reports.view",
    "billing.manage",
  ],
  manager: [
    "services.manage",
    "staff.manage",
    "appointments.manage",
    "customers.manage",
    "invoices.manage",
    "reports.view",
  ],
  receptionist: ["appointments.manage", "customers.manage", "invoices.manage"],
  staff: ["appointments.own"],
};

export const ROLE_LABELS: Record<SalonRole, string> = {
  owner: "Business Owner",
  manager: "Manager",
  receptionist: "Receptionist",
  staff: "Service Provider",
};

export const DEFAULT_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "basic",
    name: "Basic",
    audience: "For solo studios, clinics, and salons getting started",
    monthlyPriceNpr: 1999,
    yearlyPriceNpr: 19990,
    maxStaff: 5,
    whatsappAutomation: false,
    advancedReports: false,
    prioritySupport: false,
    isActive: true,
  },
  {
    id: "standard",
    name: "Standard",
    audience: "For growing practices, clinics, and service studios with active desks",
    monthlyPriceNpr: 3999,
    yearlyPriceNpr: 39990,
    maxStaff: 15,
    whatsappAutomation: true,
    advancedReports: false,
    prioritySupport: false,
    isActive: true,
  },
  {
    id: "premium",
    name: "Premium",
    audience: "For high-volume service teams, clinics, and full-service studios",
    monthlyPriceNpr: 7499,
    yearlyPriceNpr: 74990,
    maxStaff: 60,
    whatsappAutomation: true,
    advancedReports: true,
    prioritySupport: true,
    isActive: true,
  },
];

export const PLAN_LABELS: Record<PlanId, string> = {
  basic: "Basic",
  standard: "Standard",
  premium: "Premium",
};

export const STATUS_LABELS: Record<string, string> = {
  trial: "Free trial",
  active: "Active",
  suspended: "Suspended",
  deactivated: "Deactivated",
  invited: "Invited",
  inactive: "Inactive",
  not_connected: "Not connected",
  pending_setup: "Pending setup",
  connected: "Connected",
  verification_required: "Verification required",
  disconnected: "Disconnected",
  error: "Attention required",
};

export function hasPermission(
  role: SalonRole | null | undefined,
  perm: Permission,
): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(perm);
}
