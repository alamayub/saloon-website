import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { resolveDomainSlug } from "./lib/publicApi.ts";
import { ContactPage } from "./pages/ContactPage.tsx";
import { FeaturesPage } from "./pages/FeaturesPage.tsx";
import { LandingPage } from "./pages/LandingPage.tsx";
import { PricingPage } from "./pages/PricingPage.tsx";
import { PublicBookingPage } from "./pages/PublicBookingPage.tsx";

function AnimatedRoutes({ customSlug }: { customSlug: string | null }) {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname, location.hash]);

  return (
    <div key={location.pathname} className="page-transition">
      <Routes location={location}>
        <Route
          path="/"
          element={
            customSlug ? (
              <Navigate to={`/book/${customSlug}`} replace />
            ) : (
              <LandingPage />
            )
          }
        />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/book/:slug" element={<PublicBookingPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  const [customSlug, setCustomSlug] = useState<string | null>(null);
  const [domainChecked, setDomainChecked] = useState(false);

  useEffect(() => {
    const host = window.location.hostname.toLowerCase();
    const isDefaultHost =
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "sajhasalon.com" ||
      host === "www.sajhasalon.com";
    if (isDefaultHost) {
      setDomainChecked(true);
      return;
    }
    void resolveDomainSlug(host)
      .then((slug) => setCustomSlug(slug))
      .finally(() => setDomainChecked(true));
  }, []);

  if (!domainChecked) {
    return null;
  }

  return (
    <BrowserRouter>
      <AnimatedRoutes customSlug={customSlug} />
    </BrowserRouter>
  );
}
