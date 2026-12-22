import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { resolveDomainSlug } from "./lib/publicApi.ts";
import { LandingPage } from "./pages/LandingPage.tsx";
import { PricingPage } from "./pages/PricingPage.tsx";
import { PublicBookingPage } from "./pages/PublicBookingPage.tsx";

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
      <Routes>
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
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/book/:slug" element={<PublicBookingPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
