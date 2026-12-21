import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PublicHeader } from "../components/layout/PublicHeader.tsx";
import { DASHBOARD_URL } from "../lib/publicApi.ts";
import { BrandMark } from "../components/ui/BrandMark.tsx";
import { ImageWithFallback } from "../components/ui/ImageWithFallback.tsx";
import {
  CRAFT_IMAGE,
  DEFAULT_SUBSCRIPTION_PLANS,
  HERO_IMAGE,
  ONBOARDING_IMAGE,
} from "../lib/constants.ts";
import { formatNpr } from "../lib/validation.ts";

const CAPABILITIES = [
  {
    index: "01.",
    title: "Isolated multi-branch workspaces",
    body: "Every salon operates inside its own secure environment. Manage branches across Kathmandu, Lalitpur, Pokhara, or Chitwan under one owner account with strict data separation.",
  },
  {
    index: "02.",
    title: "Services, staff & Nepal scheduling",
    body: "Organize haircuts, facials, massages, and bridal packages with clear durations, NPR (रु) pricing, staff roles, and Asia/Kathmandu business hours.",
  },
  {
    index: "03.",
    title: "Appointments & walk-in reception desk",
    body: "Designed for non-technical receptionists. Keep bookings, walk-ins, cancellations, and customer histories organized without double-booking staff.",
  },
  {
    index: "04.",
    title: "Invoices, partial payments & WhatsApp",
    body: "Track cash, bank transfer, eSewa, and Khalti payment records alongside automated booking confirmations and reminders powered by WhatsApp Business Cloud API.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Register your salon workspace",
    detail:
      "Sign in, claim a unique booking URL slug, and enter business details in NPR and Asia/Kathmandu defaults.",
  },
  {
    step: "02",
    title: "Add branches, services & team",
    detail:
      "Follow the guided 6-step setup wizard to configure your first location, service menu, and staff roles.",
  },
  {
    step: "03",
    title: "Operate daily from one calm dashboard",
    detail:
      "Switch between branches, control receptionist and stylist access, and track setup readiness in real time.",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-white border-b border-slate-200">
          <div className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-medium text-[#0F5C4D]">
                  Built for salons and spas in Nepal · NPR (रु) · Asia/Kathmandu
                </p>
                <h1
                  className="mt-4 font-display font-bold tracking-tight text-slate-900 leading-[1.08]"
                  style={{
                    fontSize: "clamp(2.25rem, 4vw, 3.5rem)",
                    textWrap: "balance",
                  }}
                >
                  Calm, reliable software to run every salon branch
                </h1>
                <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-xl">
                  Sajha Salon gives independent salons and spas across Nepal a
                  private workspace to manage branches, services, staff
                  permissions, appointments, NPR billing, and WhatsApp
                  communication.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href={`${DASHBOARD_URL}/register`}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F5C4D] px-6 py-3 text-sm font-medium text-white hover:bg-[#0B473B] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D]/40"
                  >
                    Create salon workspace
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <Link
                    to="/pricing"
                    className="text-sm font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 transition-colors whitespace-nowrap"
                  >
                    View NPR pricing
                  </Link>
                </div>

                <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                  <span>DD/MM/YYYY date format</span>
                  <span aria-hidden="true">·</span>
                  <span>+977 phone support</span>
                  <span aria-hidden="true">·</span>
                  <span>Multi-tenant isolation</span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <ImageWithFallback
                    src={HERO_IMAGE}
                    alt="Sunlit modern salon and spa reception interior in Kathmandu, Nepal"
                    className="h-72 sm:h-96 lg:h-full w-full object-cover"
                    fallbackLabel="Modern Salon Reception"
                  />
                </div>
              </div>
            </div>

            {/* Key platform specifications strip */}
            <div className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  NPR (रु)
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Local pricing and invoice ledger
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  4 Roles
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Owner, Manager, Receptionist, Staff
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  6 Steps
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Guided salon onboarding wizard
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  NPT UTC+5:45
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Default Asia/Kathmandu schedule
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section id="capabilities" className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-2xl">
            <h2
              className="font-display text-3xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: "balance" }}
            >
              Structured around how Nepalese salons actually operate
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              No cluttered widgets or technical jargon. Every module follows
              clear owner, manager, receptionist, and service provider
              boundaries.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-12">
            <div className="md:col-span-7 divide-y divide-slate-200 border-t border-b border-slate-200">
              {CAPABILITIES.map((item) => (
                <div key={item.index} className="py-6 flex gap-5">
                  <span className="font-mono text-sm font-medium text-[#0F5C4D] tabular-nums shrink-0 pt-0.5">
                    {item.index}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="md:col-span-5 flex flex-col gap-6">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <ImageWithFallback
                  src={ONBOARDING_IMAGE}
                  alt="Calm modern spa treatment room with folded linen towels and warm timber louvers"
                  className="h-64 w-full object-cover"
                  fallbackLabel="Spa Treatment Room"
                />
                <div className="p-5">
                  <p className="font-display text-sm font-semibold text-slate-900">
                    Supports salons, day spas, and combined studios
                  </p>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                    Configure business type during onboarding so service menus
                    and future booking rules match your operations.
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <ImageWithFallback
                  src={CRAFT_IMAGE}
                  alt="Hair styling shears, wooden comb, and botanical serum bottles arranged on pale stone"
                  className="h-44 w-full object-cover"
                  fallbackLabel="Service Craftsmanship"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section
          id="workflow"
          className="bg-white border-t border-b border-slate-200"
        >
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
                From signup to ready workspace in minutes
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Optional steps such as WhatsApp Business connection can be
                skipped during registration and completed anytime later.
              </p>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="pt-6 border-t border-slate-900/15"
                >
                  <p className="font-mono text-xs font-medium text-[#0F5C4D] tabular-nums">
                    Step {item.step}
                  </p>
                  <h3 className="mt-3 font-display text-lg font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing preview */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
                Simple plans in Nepalese Rupees
              </h2>
              <p className="mt-2 text-base text-slate-600">
                Every new salon begins on a free trial with configurable plan
                limits.
              </p>
            </div>
            <Link
              to="/pricing"
              className="text-sm font-medium text-[#0F5C4D] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Compare full plan limits
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {DEFAULT_SUBSCRIPTION_PLANS.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    {plan.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">{plan.audience}</p>
                  <p className="mt-5 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
                    {formatNpr(plan.monthlyPriceNpr)}
                    <span className="ml-1 font-sans text-sm font-normal text-slate-500">
                      / month
                    </span>
                  </p>
                  <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5 text-sm text-slate-700">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Branches</span>
                      <span className="font-mono tabular-nums">
                        {plan.maxBranches}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Staff seats</span>
                      <span className="font-mono tabular-nums">
                        {plan.maxStaff}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">
                        WhatsApp automation
                      </span>
                      <span>
                        {plan.whatsappAutomation ? "Included" : "Not included"}
                      </span>
                    </div>
                  </div>
                </div>

                <a
                  href={`${DASHBOARD_URL}/register`}
                  className="mt-7 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50 transition-colors"
                >
                  Start free trial
                </a>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200">
        <div className="mx-auto max-w-6xl px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <BrandMark className="w-4 h-4 text-[#0F5C4D]" />
            <span className="font-display font-semibold text-slate-900">
              Sajha Salon
            </span>
            <span aria-hidden="true">·</span>
            <span>Kathmandu, Nepal</span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-500">
            <Link to="/pricing" className="hover:text-slate-900">
              Pricing
            </Link>
            <a href={`${DASHBOARD_URL}/login`} className="hover:text-slate-900">
              Sign in
            </a>
            <a
              href={`${DASHBOARD_URL}/register`}
              className="hover:text-slate-900"
            >
              Register salon
            </a>
            <span>© {new Date().getFullYear()} Sajha Salon</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
