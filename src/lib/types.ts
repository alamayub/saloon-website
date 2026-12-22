export type Timestamp =
  | string
  | Date
  | {
      seconds?: number;
      nanoseconds?: number;
      toDate?: () => Date;
      toMillis?: () => number;
    };

export type BusinessType =
  | "salon"
  | "spa"
  | "beauty_parlour"
  | "barbershop"
  | "nail_studio"
  | "makeup_studio"
  | "unisex_salon"
  | "both"
  | "other";
export type SalonRole = "owner" | "manager" | "receptionist" | "staff";
export type MemberStatus = "active" | "invited" | "inactive";
export type SalonStatus = "trial" | "active" | "suspended" | "deactivated";
export type PlanId = string;
export type WhatsAppStatus =
  | "not_connected"
  | "pending_setup"
  | "connected"
  | "verification_required"
  | "disconnected"
  | "error";

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  defaultSalonId?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UserMembership {
  salonId: string;
  salonName: string;
  slug: string;
  role: SalonRole;
  status: MemberStatus;
  businessType: BusinessType;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Salon {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  businessType: BusinessType;
  description: string;
  contactPhone: string;
  contactEmail: string;
  address: string;
  city: string;
  province: string;
  website: string;
  timezone: "Asia/Kathmandu";
  currency: "NPR";
  dateFormat: "DD/MM/YYYY";
  status: SalonStatus;
  planId: PlanId;
  onboardingStep: number;
  onboardingCompleted: boolean;
  whatsappStatus: WhatsAppStatus;
  branchCount: number;
  serviceCount: number;
  staffCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface SalonMember {
  uid: string;
  salonId: string;
  fullName: string;
  email: string;
  phone: string;
  role: SalonRole;
  title: string;
  status: MemberStatus;
  permissions: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type WeekDayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

export interface DaySchedule {
  isOpen: boolean;
  start: string;
  end: string;
}

export type WeeklySchedule = Record<WeekDayKey, DaySchedule>;

export interface Branch {
  id: string;
  salonId: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  openingTime: string;
  closingTime: string;
  isPrimary: boolean;
  status: "active" | "inactive";
  weeklyHours?: WeeklySchedule;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface BranchHoliday {
  id: string;
  salonId: string;
  branchId: string;
  date: string;
  name: string;
  createdAt: Timestamp;
}

export interface ServiceCategory {
  id: string;
  salonId: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface SalonService {
  id: string;
  salonId: string;
  name: string;
  category: string;
  durationMinutes: number;
  priceNpr: number;
  discountPriceNpr?: number;
  description: string;
  branchIds?: string[];
  staffIds?: string[];
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface BranchServiceOverride {
  id: string;
  salonId: string;
  branchId: string;
  serviceId: string;
  priceNpr: number;
  isAvailable: boolean;
  updatedAt: Timestamp;
}

export interface StaffSchedule {
  memberId: string;
  salonId: string;
  weeklyHours: WeeklySchedule;
  breakStart: string;
  breakEnd: string;
  assignedBranchIds: string[];
  assignedServiceIds: string[];
  commissionPercent: number;
  updatedAt: Timestamp;
}

export interface StaffLeave {
  id: string;
  salonId: string;
  memberId: string;
  staffName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: "approved" | "pending" | "cancelled";
  createdAt: Timestamp;
}

export type BookingSource =
  | "receptionist"
  | "walk_in"
  | "online"
  | "whatsapp"
  | "phone"
  | "other";
export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show";
export type PaymentStatus = "unpaid" | "partially_paid" | "paid" | "refunded";

export interface Customer {
  id: string;
  salonId: string;
  fullName: string;
  phone: string;
  email: string;
  gender: "" | "female" | "male" | "other" | "prefer_not_to_say";
  dob: string;
  address: string;
  notes: string;
  tags: string[];
  whatsappOptIn: boolean;
  totalVisits: number;
  totalSpentNpr: number;
  outstandingNpr: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Appointment {
  id: string;
  salonId: string;
  branchId: string;
  branchName: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  serviceIds: string[];
  serviceNames: string[];
  staffId: string;
  staffName: string;
  date: string;
  startTime: string;
  endTime: string;
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
  totalPriceNpr: number;
  discountNpr: number;
  finalAmountNpr: number;
  notes: string;
  bookingSource: BookingSource;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface AppointmentHistory {
  id: string;
  salonId: string;
  appointmentId: string;
  fromStatus: string;
  toStatus: string;
  changedByName: string;
  note: string;
  createdAt: Timestamp;
}

export interface OnlineBookingRequest {
  id: string;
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
  status: "pending" | "confirmed" | "declined";
  createdAt: Timestamp;
}

export interface PublicSalonCatalog {
  salonId: string;
  slug: string;
  name: string;
  businessType: BusinessType;
  description: string;
  contactPhone: string;
  city: string;
  province: string;
  address: string;
  branches: {
    id: string;
    name: string;
    address: string;
    city: string;
    phone: string;
    openingTime: string;
    closingTime: string;
  }[];
  services: {
    id: string;
    name: string;
    category: string;
    durationMinutes: number;
    priceNpr: number;
    discountPriceNpr?: number;
    description: string;
    branchIds: string[];
  }[];
  staff: {
    uid: string;
    fullName: string;
    title: string;
  }[];
  updatedAt: Timestamp;
}

export type InvoiceStatus = "unpaid" | "partially_paid" | "paid" | "void";
export type PaymentMethod =
  | "cash"
  | "bank_transfer"
  | "esewa"
  | "khalti"
  | "card"
  | "other";

export interface InvoiceItem {
  id: string;
  description: string;
  qty: number;
  unitPriceNpr: number;
  lineTotalNpr: number;
}

export interface Invoice {
  id: string;
  salonId: string;
  invoiceNumber: string;
  branchId: string;
  branchName: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  appointmentId: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  subtotalNpr: number;
  discountNpr: number;
  taxPercent: number;
  taxAmountNpr: number;
  totalAmountNpr: number;
  paidAmountNpr: number;
  balanceNpr: number;
  status: InvoiceStatus;
  notes: string;
  createdByName: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Payment {
  id: string;
  salonId: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  branchId: string;
  amountNpr: number;
  method: PaymentMethod;
  reference: string;
  paymentDate: string;
  note: string;
  recordedByName: string;
  createdAt: Timestamp;
}

export type WhatsAppTemplatePurpose =
  | "booking_confirmation"
  | "booking_reminder"
  | "invoice_sent"
  | "follow_up"
  | "custom";

export type WhatsAppTemplateCategory =
  | "utility"
  | "marketing"
  | "authentication";
export type WhatsAppTemplateStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "rejected";
export type WhatsAppMessageStatus =
  | "queued"
  | "sent"
  | "delivered"
  | "read"
  | "failed"
  | "received";

export interface WhatsAppConfig {
  id: string;
  salonId: string;
  provider: "wacrm";
  status: WhatsAppStatus;
  wabaId: string;
  phoneNumberId: string;
  displayPhoneNumber: string;
  verifiedBusinessName: string;
  webhookConfigured: boolean;
  lastCheckedAt: string;
  lastError: string;
  updatedAt: Timestamp;
}

export interface WhatsAppTemplate {
  id: string;
  salonId: string;
  name: string;
  purpose: WhatsAppTemplatePurpose;
  category: WhatsAppTemplateCategory;
  language: string;
  bodyPreview: string;
  status: WhatsAppTemplateStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface WhatsAppMessage {
  id: string;
  salonId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  direction: "outbound" | "inbound";
  templateName: string;
  body: string;
  status: WhatsAppMessageStatus;
  providerMessageId: string;
  errorMessage: string;
  sentByName: string;
  createdAt: Timestamp;
}

export type WhatsAppAutomationTrigger =
  | "booking_confirmed"
  | "appointment_reminder_24h"
  | "appointment_reminder_2h"
  | "invoice_issued"
  | "follow_up_after_visit";

export type WhatsAppJobStatus =
  | "scheduled"
  | "skipped_no_opt_in"
  | "sent"
  | "failed"
  | "cancelled";

export interface WhatsAppAutomation {
  id: string;
  salonId: string;
  trigger: WhatsAppAutomationTrigger;
  name: string;
  enabled: boolean;
  templateName: string;
  messageTemplate: string;
  offsetMinutes: number;
  requireOptIn: boolean;
  updatedAt: Timestamp;
}

export interface WhatsAppJob {
  id: string;
  salonId: string;
  ruleId: string;
  trigger: WhatsAppAutomationTrigger;
  entityType: "appointment" | "invoice";
  entityId: string;
  idempotencyKey: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  templateName: string;
  renderedBody: string;
  scheduledFor: string;
  status: WhatsAppJobStatus;
  attempts: number;
  lastError: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface AuditLog {
  id: string;
  salonId: string;
  actorUid: string;
  actorName: string;
  action: string;
  summary: string;
  createdAt: Timestamp;
}

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  audience: string;
  monthlyPriceNpr: number;
  yearlyPriceNpr: number;
  discountPercent?: number;
  maxBranches: number;
  maxStaff: number;
  maxServices?: number;
  maxCategories?: number;
  whatsappAutomation: boolean;
  advancedReports: boolean;
  prioritySupport: boolean;
  isActive: boolean;
  updatedAt?: Timestamp;
}

export type BillingCycle = "monthly" | "yearly";
export type SubscriptionStatus =
  | "trial"
  | "active"
  | "past_due"
  | "suspended"
  | "cancelled";

export interface Subscription {
  id: string;
  salonId: string;
  planId: PlanId;
  billingCycle: BillingCycle;
  status: SubscriptionStatus;
  amountNpr: number;
  trialEndsAt: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  notes: string;
  updatedAt?: Timestamp;
}

export interface PublicBusinessType {
  id: string;
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface SubscriptionPayment {
  id: string;
  salonId: string;
  salonName: string;
  planId: PlanId;
  billingCycle: BillingCycle;
  amountNpr: number;
  method: PaymentMethod;
  reference: string;
  paymentDate: string;
  periodStart: string;
  periodEnd: string;
  note: string;
  recordedByName: string;
  createdAt?: Timestamp;
}

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  supportPhone: string;
  defaultTimezone: "Asia/Kathmandu";
  defaultCurrency: "NPR";
  trialDays: number;
  updatedAt?: Timestamp;
}

export type Permission =
  | "salon.manage"
  | "branches.manage"
  | "services.manage"
  | "staff.manage"
  | "appointments.manage"
  | "appointments.own"
  | "customers.manage"
  | "invoices.manage"
  | "whatsapp.manage"
  | "reports.view"
  | "billing.manage";
