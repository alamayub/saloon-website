import { Link } from "react-router-dom";
import { DASHBOARD_URL } from "../../lib/publicApi.ts";
import { BrandMark } from "../ui/BrandMark.tsx";

export function PublicFooter() {
  return (
    <footer className="bg-white border-t border-slate-200">
      <div className="mx-auto max-w-6xl px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <BrandMark className="w-4 h-4 text-[#0F5C4D]" />
          <span className="font-display font-semibold text-slate-900">
            Sajha Salon
          </span>
          <span aria-hidden="true">·</span>
          <span>Birgunj, Nepal</span>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-500">
          <Link to="/features" className="hover:text-slate-900">
            Features
          </Link>
          <Link to="/pricing" className="hover:text-slate-900">
            Pricing
          </Link>
          <Link to="/contact" className="hover:text-slate-900">
            Contact
          </Link>
          <a href={`${DASHBOARD_URL}/login`} className="hover:text-slate-900">
            Sign in
          </a>
          <a
            href={`${DASHBOARD_URL}/register`}
            className="hover:text-slate-900"
          >
            Register business
          </a>
          <span>© {new Date().getFullYear()} Sajha Salon</span>
        </div>
      </div>
    </footer>
  );
}
