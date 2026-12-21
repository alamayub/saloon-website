import { Link, useLocation } from "react-router-dom";
import { DASHBOARD_URL } from "../../lib/publicApi.ts";
import { BrandMark } from "../ui/BrandMark.tsx";

export function PublicHeader() {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="shrink-0">
          <BrandMark />
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <a
            href="/#features"
            className="hover:text-slate-900 transition-colors"
          >
            Features
          </a>
          <a
            href="/#workflow"
            className="hover:text-slate-900 transition-colors"
          >
            How it works
          </a>
          <Link
            to="/pricing"
            className={`hover:text-slate-900 transition-colors ${
              location.pathname === "/pricing"
                ? "text-slate-900 font-semibold"
                : ""
            }`}
          >
            Pricing
          </Link>
        </nav>

        <div className="flex items-center gap-3">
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
      </div>
    </header>
  );
}
