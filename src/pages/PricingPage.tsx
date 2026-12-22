import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PublicFooter } from "../components/layout/PublicFooter.tsx";
import { PublicHeader } from "../components/layout/PublicHeader.tsx";
import { DEFAULT_SUBSCRIPTION_PLANS } from "../lib/constants.ts";
import {
  DASHBOARD_URL,
  fetchPublicSubscriptionPlans,
} from "../lib/publicApi.ts";
import type { SubscriptionPlan } from "../lib/types.ts";
import { formatNpr } from "../lib/validation.ts";

export function PricingPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>(
    DEFAULT_SUBSCRIPTION_PLANS,
  );
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublicSubscriptionPlans()
      .then((remote) => {
        if (active && remote.length > 0) {
          const order: Record<string, number> = { basic: 0, standard: 1, premium: 2 };
          setPlans(
            [...remote]
              .filter((p) => p.isActive)
              .sort((a, b) => (order[a.id] ?? 9) - (order[b.id] ?? 9)),
          );
        }
      })
      .catch(() => {
        // Fallback to initial plan configuration when catalog is not yet saved by admin
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 flex flex-col">
      <PublicHeader />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#0F5C4D]">
              Subscription plans · NPR (रु)
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-900">
              Pricing built for single studios, clinics, and multi-branch teams
            </h1>
            <p className="mt-3 text-base text-slate-600">
              Every business starts on a free trial. Plan limits and discounts
              are configurable as your team grows.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 self-start md:self-auto"
            role="group"
            aria-label="Billing interval"
          >
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                billing === "monthly"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                billing === "yearly"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Yearly
            </button>
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {plans.map((plan) => {
            const price =
              billing === "monthly"
                ? plan.monthlyPriceNpr
                : plan.yearlyPriceNpr;
            const isPrimary = plan.id === "standard";
            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-xl bg-white p-7 border ${
                  isPrimary ? "border-[#0F5C4D]" : "border-slate-200"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-xl font-semibold text-slate-900">
                      {plan.name}
                    </h2>
                    {plan.discountPercent && plan.discountPercent > 0 ? (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#0F5C4D]">
                        {plan.discountPercent}% OFF
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{plan.audience}</p>
                  <p className="mt-6 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
                    {loading
                      ? "—"
                      : formatNpr(
                          plan.discountPercent && plan.discountPercent > 0
                            ? Math.round(price * (1 - plan.discountPercent / 100))
                            : price,
                        )}
                    <span className="ml-1 font-sans text-sm font-normal text-slate-500">
                      / {billing === "monthly" ? "month" : "year"}
                    </span>
                  </p>

                  <dl className="mt-7 pt-6 border-t border-slate-100 space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-600">Maximum branches</dt>
                      <dd className="font-mono font-medium text-slate-900 tabular-nums">
                        {plan.maxBranches}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-600">Staff seats</dt>
                      <dd className="font-mono font-medium text-slate-900 tabular-nums">
                        {plan.maxStaff}
                      </dd>
                    </div>
                    {typeof plan.maxServices === "number" ? (
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-600">Services</dt>
                        <dd className="font-mono font-medium text-slate-900 tabular-nums">
                          {plan.maxServices}
                        </dd>
                      </div>
                    ) : null}
                    {typeof plan.maxCategories === "number" ? (
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-600">Categories</dt>
                        <dd className="font-mono font-medium text-slate-900 tabular-nums">
                          {plan.maxCategories}
                        </dd>
                      </div>
                    ) : null}
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-600">WhatsApp automation</dt>
                      <dd className="font-medium text-slate-900">
                        {plan.whatsappAutomation ? "Included" : "Not included"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-600">Advanced reports</dt>
                      <dd className="font-medium text-slate-900">
                        {plan.advancedReports ? "Included" : "Standard"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-600">Priority support</dt>
                      <dd className="font-medium text-slate-900">
                        {plan.prioritySupport ? "Included" : "Standard"}
                      </dd>
                    </div>
                  </dl>
                </div>

                <a
                  href={`${DASHBOARD_URL}/register`}
                  className={`mt-8 inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                    isPrimary
                      ? "bg-[#0F5C4D] text-white hover:bg-[#0B473B]"
                      : "bg-white text-slate-900 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  Start free trial
                </a>
              </div>
            );
          })}
        </div>

        <p className="mt-10 text-xs text-slate-500">
          Online checkout via eSewa and Khalti is supported alongside manual
          billing (Cash, Bank Transfer, eSewa, Khalti, Fonepay).
        </p>
      </main>

      <PublicFooter />
    </div>
  );
}
