import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PublicFooter } from "../components/layout/PublicFooter.tsx";
import { PublicHeader } from "../components/layout/PublicHeader.tsx";
import {
  DASHBOARD_URL,
  fetchPublicBusinessTypes,
  fetchPublicSubscriptionPlans,
} from "../lib/publicApi.ts";
import { DEFAULT_SUBSCRIPTION_PLANS } from "../lib/constants.ts";
import type { PublicBusinessType, SubscriptionPlan } from "../lib/types.ts";
import { formatNpr } from "../lib/validation.ts";

const FALLBACK_BUSINESS_TYPES: PublicBusinessType[] = [
  { id: "salon", name: "Hair Salon" },
  { id: "spa", name: "Day Spa & Massage" },
  { id: "beauty_parlour", name: "Beauty Parlour" },
  { id: "dental", name: "Dental Clinic" },
  { id: "clinic", name: "Health & Wellness Clinic" },
  { id: "barbershop", name: "Barbershop & Grooming" },
];

export function LandingPage() {
  const [businessTypes, setBusinessTypes] = useState<PublicBusinessType[]>(
    FALLBACK_BUSINESS_TYPES,
  );
  const [plans, setPlans] = useState<SubscriptionPlan[]>(
    DEFAULT_SUBSCRIPTION_PLANS,
  );

  useEffect(() => {
    let active = true;
    fetchPublicBusinessTypes()
      .then((types) => {
        if (active && types.length > 0) setBusinessTypes(types);
      })
      .catch(() => {});
    fetchPublicSubscriptionPlans()
      .then((remote) => {
        if (active && remote.length > 0) {
          const order: Record<string, number> = {
            basic: 0,
            standard: 1,
            premium: 2,
          };
          setPlans(
            [...remote]
              .filter((p) => p.isActive)
              .sort((a, b) => (order[a.id] ?? 9) - (order[b.id] ?? 9)),
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 flex flex-col">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-white border-b border-slate-200">
          <div className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-xs font-medium text-[#0F5C4D]">
                  Built for appointment-led businesses across Nepal · NPR (रु) · Asia/Kathmandu
                </p>
                <h1
                  className="mt-4 font-display font-bold tracking-tight text-slate-900 leading-[1.08]"
                  style={{
                    fontSize: "clamp(2.25rem, 4vw, 3.5rem)",
                    textWrap: "balance",
                  }}
                >
                  One calm operating system for every service business
                </h1>
                <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-xl">
                  Whether you run a clinic, dental practice, salon, spa, beauty
                  parlour, or specialty studio, manage branches, appointments,
                  staff commissions &amp; attendance, inventory, P&amp;L
                  reports, and automated WhatsApp communication in one private
                  workspace.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {businessTypes.slice(0, 8).map((bt) => (
                    <span
                      key={bt.id}
                      className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      {bt.name}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href={`${DASHBOARD_URL}/register`}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F5C4D] px-6 py-3 text-sm font-medium text-white hover:bg-[#0B473B] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5C4D]/40"
                  >
                    Create business workspace
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <Link
                    to="/features"
                    className="text-sm font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 transition-colors whitespace-nowrap"
                  >
                    Explore features
                  </Link>
                  <Link
                    to="/pricing"
                    className="text-sm font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 transition-colors whitespace-nowrap"
                  >
                    View NPR pricing
                  </Link>
                </div>

                <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                  <span>eSewa &amp; Khalti deposits</span>
                  <span aria-hidden="true">·</span>
                  <span>WhatsApp CRM &amp; ratings</span>
                  <span aria-hidden="true">·</span>
                  <span>Expenses &amp; P&amp;L ledger</span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="h-full rounded-xl border border-slate-200 bg-[#F8F9FA] p-6 sm:p-7 flex flex-col justify-between gap-6">
                  <div>
                    <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#0F5C4D]">
                      Included in every workspace
                    </p>
                    <h2 className="mt-2 font-display text-lg font-semibold text-slate-900">
                      End-to-end daily operations
                    </h2>
                  </div>
                  <dl className="divide-y divide-slate-200 border-t border-b border-slate-200 text-sm">
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-slate-600">Online booking &amp; deposits</dt>
                      <dd className="font-medium text-slate-900">eSewa · Khalti</dd>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-slate-600">Staff compensation</dt>
                      <dd className="font-medium text-slate-900">Salary · Commission %</dd>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-slate-600">Financial ledger</dt>
                      <dd className="font-medium text-slate-900">Income · Expenses · P&amp;L</dd>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-slate-600">WhatsApp automation</dt>
                      <dd className="font-medium text-slate-900">30m alerts · Inbox · 1–5★</dd>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="text-slate-600">Inventory &amp; POS</dt>
                      <dd className="font-medium text-slate-900">Retail · Back-bar stock</dd>
                    </div>
                  </dl>
                  <p className="text-xs text-slate-500">
                    Strict multi-tenant isolation with role-based access for owners, managers, receptionists, and practitioners.
                  </p>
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
                  WhatsApp
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  30m reminders, live inbox &amp; 1–5★ ratings
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  P&amp;L Ledger
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Income, expenses, salaries &amp; net profit
                </p>
              </div>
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
                Every new business begins on a free trial with configurable
                plan limits and discounts.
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
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-slate-900">
                      {plan.name}
                    </h3>
                    {plan.discountPercent && plan.discountPercent > 0 ? (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F5C4D]">
                        {plan.discountPercent}% OFF
                      </span>
                    ) : null}
                  </div>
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

      <PublicFooter />
    </div>
  );
}
