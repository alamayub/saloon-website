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

export const ROLE_PERMISSIONS: Record<SalonRole, Permission[]> = {
  owner: [
    "salon.manage",
    "branches.manage",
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
    "branches.manage",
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
  owner: "Salon Owner",
  manager: "Manager",
  receptionist: "Receptionist",
  staff: "Service Provider",
};

export const DEFAULT_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "basic",
    name: "Basic",
    audience: "For single-branch salons getting started",
    monthlyPriceNpr: 1999,
    yearlyPriceNpr: 19990,
    maxBranches: 1,
    maxStaff: 5,
    whatsappAutomation: false,
    advancedReports: false,
    prioritySupport: false,
    isActive: true,
  },
  {
    id: "standard",
    name: "Standard",
    audience: "For growing salons & spas with active reception desks",
    monthlyPriceNpr: 3999,
    yearlyPriceNpr: 39990,
    maxBranches: 2,
    maxStaff: 15,
    whatsappAutomation: true,
    advancedReports: false,
    prioritySupport: false,
    isActive: true,
  },
  {
    id: "premium",
    name: "Premium",
    audience: "For multi-branch salon groups and full-service spas",
    monthlyPriceNpr: 7499,
    yearlyPriceNpr: 74990,
    maxBranches: 10,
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

export const HERO_IMAGE =
  "/src/assets/images/hero_nepal_salon_1797826627504.jpg";
export const ONBOARDING_IMAGE =
  "/src/assets/images/onboarding_spa_interior_1797826628147.jpg";
export const CRAFT_IMAGE =
  "/src/assets/images/brand_salon_craft_1797826628924.jpg";

export function hasPermission(
  role: SalonRole | null | undefined,
  perm: Permission,
): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(perm);
}
