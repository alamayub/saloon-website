import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PublicFooter } from "../components/layout/PublicFooter.tsx";
import { PublicHeader } from "../components/layout/PublicHeader.tsx";
import { DASHBOARD_URL } from "../lib/publicApi.ts";

const CAPABILITIES = [
  {
    index: "01.",
    title: "Built for salons, spas, clinics & wellness studios",
    body: "Choose your business type, country, and currency during onboarding to pre-fill tailored categories and service templates—or customize your own menu with bulk import.",
  },
  {
    index: "02.",
    title: "Appointments, online booking & eSewa/Khalti deposits",
    body: "Run walk-ins and online bookings from a public booking page or custom domain, with optional eSewa/Khalti advance deposits and calendar scheduling.",
  },
  {
    index: "03.",
    title: "Staff roster, role-based access & commissions",
    body: "Invite Owners, Managers, Receptionists, and Service Providers with granular permissions and service-level commission tracking.",
  },
  {
    index: "04.",
    title: "Invoicing, transactions ledger & analytics reports",
    body: "Generate itemized invoices with tax and discounts, record cash or digital payments, and track revenue, staff commissions, and P&L in real time.",
  },
  {
    index: "05.",
    title: "WhatsApp automation, live inbox & 1–5 star ratings",
    body: "Send automatic booking confirmations, reminders, completion messages, and 1–5 star rating requests—with real-time delivery status and a WhatsApp Web-style inbox.",
  },
  {
    index: "06.",
    title: "Multi-country, multi-currency & 14-day free trial",
    body: "Select your country to auto-configure your currency and country code across the dashboard, public booking page, and mobile app—starting with a 14-day Basic free trial.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Register & pick your business type",
    detail:
      "Sign up with phone & password, claim your booking URL or custom domain, and select your industry profile, country, and currency on a 14-day Basic free trial.",
  },
  {
    step: "02",
    title: "Bulk-load categories, services & team",
    detail:
      "Start with pre-filled industry categories and services in a bulk table, and invite staff with role-based permissions.",
  },
  {
    step: "03",
    title: "Automate bookings, WhatsApp & P&L",
    detail:
      "Accept online deposits, send automated WhatsApp reminders and rating links, and monitor revenue, commissions, and net profit live.",
  },
];

export function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        <section className="bg-white border-b border-slate-200">
          <div className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#0F5C4D]">
                Platform features &amp; workflow
              </p>
              <h1
                className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-900"
                style={{ textWrap: "balance" }}
              >
                Structured around how Nepalese service businesses actually operate
              </h1>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                No cluttered widgets or technical jargon. Every workspace adapts
                to your industry with clear owner, manager, receptionist, and
                practitioner boundaries.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {CAPABILITIES.map((item) => (
                <div
                  key={item.index}
                  className="rounded-xl border border-slate-200 bg-[#F8F9FA] p-6 flex flex-col gap-3"
                >
                  <span className="font-mono text-sm font-medium text-[#0F5C4D] tabular-nums">
                    {item.index}
                  </span>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#0F5C4D]">How it works</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
              From signup to ready workspace in minutes
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Optional steps such as WhatsApp Business connection can be skipped
              during registration and completed anytime later.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-white p-6"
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

          <div className="mt-14 rounded-xl border border-slate-200 bg-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-xl font-semibold text-slate-900">
                Ready to set up your business workspace?
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Start a free trial or compare our NPR subscription plans.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/pricing"
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50 transition-colors"
              >
                View pricing
              </Link>
              <a
                href={`${DASHBOARD_URL}/register`}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F5C4D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0B473B] transition-colors"
              >
                Start free trial
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
