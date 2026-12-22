import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { DASHBOARD_URL } from "../../lib/publicApi.ts";
import { BrandMark } from "../ui/BrandMark.tsx";

const NAV_ITEMS = [
  { to: "/features", label: "Features" },
  { to: "/pricing", label: "Pricing" },
  { to: "/contact", label: "Contact" },
] as const;

export function PublicHeader() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link
          to="/"
          className="shrink-0 inline-flex items-center gap-2.5"
          aria-label="Sajha Salon home"
        >
          <BrandMark />
          <span className="font-display text-sm font-bold tracking-wider uppercase text-slate-900">
            SAJHA SALON
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`hover:text-slate-900 transition-colors ${
                location.pathname === item.to
                  ? "text-slate-900 font-semibold"
                  : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <a
            href={`${DASHBOARD_URL}/login`}
            className="text-sm font-medium text-slate-700 hover:text-slate-900 px-3 py-2"
          >
            Sign in
          </a>
          <a
            href={`${DASHBOARD_URL}/register`}
            className="inline-flex items-center justify-center rounded-lg bg-[#0F5C4D] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B473B] transition-colors"
          >
            Start free trial
          </a>
        </div>

        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 transition-colors"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-nav-menu"
          className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-3"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  location.pathname === item.to
                    ? "bg-slate-100 text-slate-900 font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <a
              href={`${DASHBOARD_URL}/login`}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors"
            >
              Sign in
            </a>
            <a
              href={`${DASHBOARD_URL}/register`}
              className="inline-flex items-center justify-center rounded-lg bg-[#0F5C4D] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0B473B] transition-colors"
            >
              Start free trial
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
