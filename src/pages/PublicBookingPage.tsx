import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Clock, MapPin, Phone, Star } from "lucide-react";
import { BrandMark } from "../components/ui/BrandMark.tsx";
import { Button } from "../components/ui/Button.tsx";
import { InputField, TextareaField } from "../components/ui/Field.tsx";
import {
  fetchPublicSalonCatalog,
  fetchPublicShowcase,
  getTodayIsoKathmandu,
  initiateBookingDepositCheckout,
  minutesToTime,
  submitOnlineBookingRequest,
  submitPublicReview,
  timeToMinutes,
  verifyBookingDepositPayment,
  type PublicPortfolioItem,
  type PublicReview,
} from "../lib/publicApi.ts";
import type { PublicSalonCatalog } from "../lib/types.ts";
import {
  formatIsoDateDisplay,
  formatNpr,
  PHONE_PATTERN,
} from "../lib/validation.ts";

const STEP_LABELS = [
  "Branch",
  "Services",
  "Staff",
  "Date & time",
  "Details",
] as const;

export function PublicBookingPage() {
  const { slug = "" } = useParams();

  const [catalog, setCatalog] = useState<PublicSalonCatalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);

  const [branchId, setBranchId] = useState("");
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [staffId, setStaffId] = useState("any");
  const [date, setDate] = useState(getTodayIsoKathmandu());
  const [preferredTime, setPreferredTime] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("+977 ");
  const [notes, setNotes] = useState("");
  const [whatsappConsent, setWhatsappConsent] = useState(true);
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [depositPaidNpr, setDepositPaidNpr] = useState<number | null>(null);
  const [depositBusy, setDepositBusy] = useState(false);

  const [portfolio, setPortfolio] = useState<PublicPortfolioItem[]>([]);
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [revName, setRevName] = useState("");
  const [revPhone, setRevPhone] = useState("");
  const [revAppointmentId, setRevAppointmentId] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revSaving, setRevSaving] = useState(false);
  const [revSubmitted, setRevSubmitted] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rate = params.get("rate");
    const apptId = params.get("appointmentId") || "";
    const name = params.get("name") || "";
    const phone = params.get("phone") || "";
    if (name) setRevName(name);
    if (phone) setRevPhone(phone);
    if (apptId) setRevAppointmentId(apptId);
    if (rate) {
      setTimeout(() => {
        document.getElementById("review-form")?.scrollIntoView({ behavior: "smooth" });
      }, 300);
    }
  }, []);

  useEffect(() => {
    if (!slug) return;
    void fetchPublicShowcase(slug)
      .then((res) => {
        setPortfolio(res.portfolio);
        setReviews(res.reviews);
        setAverageRating(res.averageRating);
      })
      .catch(() => {});
  }, [slug]);

  // Verify eSewa/Khalti booking deposit on return
  useEffect(() => {
    if (!slug || !catalog) return;
    const params = new URLSearchParams(window.location.search);
    const esewaData = params.get("data");
    const khaltiPidx = params.get("pidx");
    if (!esewaData && !khaltiPidx) return;

    const pendingRaw = window.sessionStorage.getItem("sajha_pending_booking_deposit");
    const pending = pendingRaw
      ? (JSON.parse(pendingRaw) as {
          bookingId?: string;
          salonId?: string;
          depositAmountNpr?: number;
        })
      : {};
    if (!pending.bookingId) return;

    const gateway: "esewa" | "khalti" = esewaData ? "esewa" : "khalti";
    void verifyBookingDepositPayment(slug, pending.bookingId, {
      salonId: pending.salonId || catalog.salonId,
      gateway,
      depositAmountNpr: pending.depositAmountNpr || 100,
      data: esewaData || undefined,
      pidx: khaltiPidx || undefined,
    })
      .then((res) => {
        window.sessionStorage.removeItem("sajha_pending_booking_deposit");
        window.history.replaceState({}, "", window.location.pathname);
        setReferenceId(pending.bookingId || null);
        setDepositPaidNpr(res.depositAmountNpr);
      })
      .catch((err) => {
        window.history.replaceState({}, "", window.location.pathname);
        setError(err instanceof Error ? err.message : "Could not verify deposit payment.");
      });
  }, [slug, catalog]);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchPublicSalonCatalog(slug)
      .then((data) => {
        if (cancelled) return;
        setCatalog(data);
        if (data?.branches.length === 1) {
          setBranchId(data.branches[0].id);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const selectedBranch = useMemo(
    () => catalog?.branches.find((b) => b.id === branchId) ?? null,
    [branchId, catalog],
  );

  const branchServices = useMemo(() => {
    if (!catalog) return [];
    if (!branchId) return catalog.services;
    return catalog.services.filter(
      (s) =>
        !s.branchIds ||
        s.branchIds.length === 0 ||
        s.branchIds.includes(branchId),
    );
  }, [branchId, catalog]);

  const selectedServices = useMemo(
    () => branchServices.filter((s) => serviceIds.includes(s.id)),
    [branchServices, serviceIds],
  );

  const totals = useMemo(() => {
    let duration = 0;
    let price = 0;
    for (const s of selectedServices) {
      duration += s.durationMinutes;
      price +=
        s.discountPriceNpr &&
        s.discountPriceNpr > 0 &&
        s.discountPriceNpr < s.priceNpr
          ? s.discountPriceNpr
          : s.priceNpr;
    }
    return {
      durationMinutes: Math.min(720, Math.max(5, duration || 30)),
      priceNpr: price,
    };
  }, [selectedServices]);

  const timeSlots = useMemo(() => {
    if (!selectedBranch) return [];
    const openMin = timeToMinutes(selectedBranch.openingTime || "09:00");
    const closeMin = timeToMinutes(selectedBranch.closingTime || "20:00");
    const slots: string[] = [];
    for (let t = openMin; t + totals.durationMinutes <= closeMin; t += 30) {
      slots.push(minutesToTime(t));
    }
    return slots;
  }, [selectedBranch, totals.durationMinutes]);

  const selectedStaffName = useMemo(() => {
    if (staffId === "any") return "Any available staff";
    return (
      catalog?.staff.find((m) => m.uid === staffId)?.fullName ||
      "Any available staff"
    );
  }, [catalog, staffId]);

  const toggleService = (id: string) => {
    setError(null);
    setServiceIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 10) {
        setError("Select up to 10 services per online booking request.");
        return prev;
      }
      return [...prev, id];
    });
  };

  const canProceed = () => {
    if (step === 0) return Boolean(selectedBranch);
    if (step === 1) return selectedServices.length > 0;
    if (step === 2) return true;
    if (step === 3) return Boolean(date) && Boolean(preferredTime);
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!catalog || !selectedBranch) return;
    setError(null);

    // Silent honeypot check for automated spam bots
    if (honeypot.trim().length > 0) {
      setReferenceId("obk_received");
      return;
    }

    const name = customerName.trim();
    const phone = customerPhone.trim();
    if (name.length < 2) {
      setError("Enter your full name (at least 2 characters).");
      return;
    }
    if (!PHONE_PATTERN.test(phone)) {
      setError("Enter a valid phone number (for example +977 98XXXXXXXX).");
      return;
    }
    if (selectedServices.length === 0) {
      setError("Select at least one service.");
      return;
    }
    if (!preferredTime || preferredTime.length !== 5) {
      setError("Choose a preferred appointment time.");
      return;
    }

    setSubmitting(true);
    try {
      const refId = await submitOnlineBookingRequest({
        salonId: catalog.salonId,
        slug: catalog.slug,
        branchId: selectedBranch.id,
        branchName: selectedBranch.name,
        serviceIds: selectedServices.map((s) => s.id),
        serviceNames: selectedServices.map((s) => s.name),
        preferredStaffId: staffId,
        preferredStaffName: selectedStaffName,
        date,
        preferredTime,
        customerName: name,
        customerPhone: phone,
        notes: notes.trim(),
        whatsappConsent,
        estimatedDurationMinutes: totals.durationMinutes,
        estimatedPriceNpr: totals.priceNpr,
      });
      setReferenceId(refId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit your booking request. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
        <p className="text-sm text-slate-500">Loading booking page...</p>
      </div>
    );
  }

  if (!catalog) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-lg border border-slate-200 bg-white p-8 text-center space-y-4">
          <BrandMark className="w-6 h-6 text-[#0F5C4D] mx-auto" />
          <div className="space-y-1">
            <h1 className="font-display text-lg font-semibold text-slate-900">
              Booking page unavailable
            </h1>
            <p className="text-sm text-slate-500">
              This salon has not published its online booking catalog yet or the
              link is incorrect.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-lg bg-[#0F5C4D] px-4 py-2 text-sm font-medium text-white hover:bg-[#0B473B]"
          >
            Back to Sajha Salon
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
      {/* Minimal Public Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="font-display text-base font-semibold text-slate-900 truncate">
              {catalog.name}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {catalog.city}
              {catalog.province ? `, ${catalog.province}` : ""}
              {catalog.contactPhone ? ` · ${catalog.contactPhone}` : ""}
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 whitespace-nowrap shrink-0"
          >
            <BrandMark className="w-4 h-4 text-[#0F5C4D]" />
            Sajha Salon
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {referenceId ? (
          <div className="max-w-xl mx-auto rounded-lg border border-slate-200 bg-white p-8 text-center space-y-5">
            <CheckCircle2
              className="w-10 h-10 text-[#0F5C4D] mx-auto"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h1 className="font-display text-xl font-semibold text-slate-900">
                Booking request received
              </h1>
              <p className="text-sm text-slate-600">
                {catalog.name} will review and confirm your preferred time
                shortly.
              </p>
            </div>

            <dl className="text-left text-xs border-t border-b border-slate-100 py-4 space-y-2">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Reference ID</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  {referenceId}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Branch</dt>
                <dd className="text-slate-900 text-right">
                  {selectedBranch?.name}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Services</dt>
                <dd className="text-slate-900 text-right">
                  {selectedServices.map((s) => s.name).join(", ")}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Staff</dt>
                <dd className="text-slate-900">{selectedStaffName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Preferred time</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatIsoDateDisplay(date)} · {preferredTime}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Estimated total</dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900">
                  {formatNpr(totals.priceNpr)} ({totals.durationMinutes} min)
                </dd>
              </div>
            </dl>

            {depositPaidNpr ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
                Advance deposit of <strong>{formatNpr(depositPaidNpr)}</strong> verified and recorded!
              </div>
            ) : totals.priceNpr > 0 ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-left">
                <p className="text-xs font-semibold text-slate-800">
                  Optional: Lock your slot with a 20% advance deposit ({formatNpr(Math.max(100, Math.round(totals.priceNpr * 0.2)))})
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  {(["esewa", "khalti"] as const).map((gw) => (
                    <button
                      key={gw}
                      type="button"
                      disabled={depositBusy}
                      onClick={async () => {
                        if (!catalog || !referenceId) return;
                        setDepositBusy(true);
                        setError(null);
                        try {
                          const depAmt = Math.max(100, Math.round(totals.priceNpr * 0.2));
                          const returnUrl = `${window.location.origin}${window.location.pathname}`;
                          window.sessionStorage.setItem(
                            "sajha_pending_booking_deposit",
                            JSON.stringify({
                              bookingId: referenceId,
                              salonId: catalog.salonId,
                              depositAmountNpr: depAmt,
                            }),
                          );
                          const res = await initiateBookingDepositCheckout(slug, referenceId, {
                            salonId: catalog.salonId,
                            gateway: gw,
                            depositAmountNpr: depAmt,
                            returnUrl,
                            cancelUrl: returnUrl,
                          });
                          if (res.gateway === "khalti" && res.paymentUrl) {
                            window.location.assign(res.paymentUrl);
                            return;
                          }
                          if (res.gateway === "esewa" && res.formUrl && res.formFields) {
                            const form = document.createElement("form");
                            form.method = "POST";
                            form.action = res.formUrl;
                            for (const [k, v] of Object.entries(res.formFields)) {
                              const input = document.createElement("input");
                              input.type = "hidden";
                              input.name = k;
                              input.value = v;
                              form.appendChild(input);
                            }
                            document.body.appendChild(form);
                            form.submit();
                          }
                        } catch (err) {
                          setError(err instanceof Error ? err.message : "Could not start deposit checkout.");
                          setDepositBusy(false);
                        }
                      }}
                      className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50 ${
                        gw === "esewa" ? "bg-[#60BB46]" : "bg-[#5C2D91]"
                      }`}
                    >
                      {gw === "esewa" ? "Pay deposit via eSewa" : "Pay deposit via Khalti"}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setReferenceId(null);
                setDepositPaidNpr(null);
                setStep(0);
                setServiceIds([]);
                setPreferredTime("");
                setNotes("");
              }}
            >
              Request another appointment
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {catalog.description ? (
              <p className="text-sm text-slate-600 max-w-2xl">
                {catalog.description}
              </p>
            ) : null}

            {/* Step Indicator */}
            <nav
              aria-label="Booking steps"
              className="flex flex-wrap items-center gap-2 text-xs"
            >
              {STEP_LABELS.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  disabled={idx > step}
                  onClick={() => idx < step && setStep(idx)}
                  className={`whitespace-nowrap transition-colors ${
                    idx === step
                      ? "font-semibold text-[#0F5C4D]"
                      : idx < step
                        ? "text-slate-700 hover:underline cursor-pointer"
                        : "text-slate-400 cursor-default"
                  }`}
                >
                  {idx + 1}. {label}
                  {idx < STEP_LABELS.length - 1 ? (
                    <span className="ml-2 text-slate-300">·</span>
                  ) : null}
                </button>
              ))}
            </nav>

            {error ? (
              <div
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
                role="alert"
              >
                {error}
              </div>
            ) : null}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
                {/* Step 0: Branch */}
                {step === 0 ? (
                  <div className="space-y-4">
                    <h1 className="font-display text-lg font-semibold text-slate-900">
                      Choose a branch
                    </h1>
                    {catalog.branches.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        No active branches available right now.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {catalog.branches.map((branch) => {
                          const selected = branchId === branch.id;
                          return (
                            <button
                              key={branch.id}
                              type="button"
                              onClick={() => {
                                setBranchId(branch.id);
                                setServiceIds([]);
                                setPreferredTime("");
                              }}
                              className={`w-full text-left rounded-lg border px-4 py-3.5 transition-colors cursor-pointer ${
                                selected
                                  ? "border-[#0F5C4D] bg-[#EBF3F1]/60"
                                  : "border-slate-200 hover:bg-slate-50"
                              }`}
                            >
                              <p className="text-sm font-medium text-slate-900">
                                {branch.name}
                              </p>
                              <p className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                                <span className="inline-flex items-center gap-1">
                                  <MapPin
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                  />
                                  {branch.address || branch.city || "Nepal"}
                                </span>
                                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                                  <Clock
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                  />
                                  {branch.openingTime} – {branch.closingTime}
                                </span>
                                {branch.phone ? (
                                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                                    <Phone
                                      className="w-3.5 h-3.5"
                                      aria-hidden="true"
                                    />
                                    {branch.phone}
                                  </span>
                                ) : null}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Step 1: Services */}
                {step === 1 ? (
                  <div className="space-y-4">
                    <h1 className="font-display text-lg font-semibold text-slate-900">
                      Select services
                    </h1>
                    {branchServices.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        No services listed for this branch yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                        {branchServices.map((svc) => {
                          const checked = serviceIds.includes(svc.id);
                          const price =
                            svc.discountPriceNpr &&
                            svc.discountPriceNpr > 0 &&
                            svc.discountPriceNpr < svc.priceNpr
                              ? svc.discountPriceNpr
                              : svc.priceNpr;
                          return (
                            <label
                              key={svc.id}
                              className={`flex items-start justify-between gap-4 px-4 py-3.5 cursor-pointer transition-colors ${
                                checked
                                  ? "bg-[#EBF3F1]/60"
                                  : "hover:bg-slate-50"
                              }`}
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleService(svc.id)}
                                  className="mt-1 rounded border-slate-300 text-[#0F5C4D]"
                                />
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-slate-900">
                                    {svc.name}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {svc.category} ·{" "}
                                    <span className="font-mono tabular-nums">
                                      {svc.durationMinutes} min
                                    </span>
                                  </p>
                                  {svc.description ? (
                                    <p className="text-xs text-slate-500 mt-1">
                                      {svc.description}
                                    </p>
                                  ) : null}
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                                  {formatNpr(price)}
                                </p>
                                {price < svc.priceNpr ? (
                                  <p className="font-mono tabular-nums text-[11px] text-slate-400 line-through">
                                    {formatNpr(svc.priceNpr)}
                                  </p>
                                ) : null}
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Step 2: Staff */}
                {step === 2 ? (
                  <div className="space-y-4">
                    <h1 className="font-display text-lg font-semibold text-slate-900">
                      Preferred stylist or therapist
                    </h1>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setStaffId("any")}
                        className={`text-left rounded-lg border px-4 py-3.5 cursor-pointer transition-colors ${
                          staffId === "any"
                            ? "border-[#0F5C4D] bg-[#EBF3F1]/60"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <p className="text-sm font-medium text-slate-900">
                          Any available staff
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Fastest confirmation with the first available
                          specialist.
                        </p>
                      </button>
                      {catalog.staff.map((member) => (
                        <button
                          key={member.uid}
                          type="button"
                          onClick={() => setStaffId(member.uid)}
                          className={`text-left rounded-lg border px-4 py-3.5 cursor-pointer transition-colors ${
                            staffId === member.uid
                              ? "border-[#0F5C4D] bg-[#EBF3F1]/60"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <p className="text-sm font-medium text-slate-900">
                            {member.fullName}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {member.title}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Step 3: Date & Time */}
                {step === 3 ? (
                  <div className="space-y-5">
                    <h1 className="font-display text-lg font-semibold text-slate-900">
                      Choose date and time
                    </h1>
                    <div className="max-w-xs">
                      <InputField
                        id="pub-date"
                        label="Preferred date"
                        type="date"
                        min={getTodayIsoKathmandu()}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-slate-800">
                        Available slots (Asia/Kathmandu)
                      </p>
                      {timeSlots.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          The selected services exceed this branch’s daily
                          operating hours.
                        </p>
                      ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                          {timeSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setPreferredTime(slot)}
                              className={`rounded-lg border py-2 text-xs font-mono tabular-nums cursor-pointer transition-colors ${
                                preferredTime === slot
                                  ? "border-[#0F5C4D] bg-[#0F5C4D] text-white"
                                  : "border-slate-200 text-slate-800 hover:bg-slate-50"
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}

                {/* Step 4: Customer Details */}
                {step === 4 ? (
                  <form
                    id="public-booking-form"
                    onSubmit={handleSubmit}
                    className="space-y-4"
                  >
                    <h1 className="font-display text-lg font-semibold text-slate-900">
                      Your details
                    </h1>
                    <p className="text-xs text-slate-500">
                      No account is required. {catalog.name} will confirm your
                      request directly.
                    </p>

                    {/* Honeypot field hidden from human users */}
                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="website_url">Website</label>
                      <input
                        id="website_url"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <InputField
                        id="pub-name"
                        label="Full name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Asha Gurung"
                        required
                      />
                      <InputField
                        id="pub-phone"
                        label="Phone number"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+977 9841234567"
                        required
                      />
                    </div>

                    <TextareaField
                      id="pub-notes"
                      label="Notes (optional)"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any special requests or preferences..."
                      maxLength={400}
                    />

                    <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={whatsappConsent}
                        onChange={(e) => setWhatsappConsent(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-[#0F5C4D]"
                      />
                      <span>
                        I agree to receive appointment confirmation and reminder
                        updates on WhatsApp.
                      </span>
                    </label>
                  </form>
                ) : null}

                {/* Step Navigation */}
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={step === 0}
                    onClick={() => {
                      setError(null);
                      setStep((s) => Math.max(0, s - 1));
                    }}
                  >
                    Back
                  </Button>
                  {step < 4 ? (
                    <Button
                      size="sm"
                      disabled={!canProceed()}
                      onClick={() => {
                        setError(null);
                        setStep((s) => Math.min(4, s + 1));
                      }}
                    >
                      Continue
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      form="public-booking-form"
                      size="sm"
                      disabled={submitting}
                    >
                      {submitting ? "Submitting..." : "Submit booking request"}
                    </Button>
                  )}
                </div>
              </div>

              {/* Summary Sidebar */}
              <aside className="lg:col-span-4 rounded-lg border border-slate-200 bg-white p-5 space-y-4">
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Booking summary
                </h2>
                <dl className="space-y-2.5 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Branch</dt>
                    <dd className="text-slate-900 text-right">
                      {selectedBranch?.name || "Not selected"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Services</dt>
                    <dd className="text-slate-900 mt-1">
                      {selectedServices.length === 0
                        ? "None selected"
                        : selectedServices.map((s) => s.name).join(", ")}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Staff</dt>
                    <dd className="text-slate-900 text-right">
                      {selectedStaffName}
                    </dd>
                  </div>
                  {preferredTime ? (
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Date & time</dt>
                      <dd className="font-mono tabular-nums text-slate-900 text-right">
                        {formatIsoDateDisplay(date)} · {preferredTime}
                      </dd>
                    </div>
                  ) : null}
                  <div className="flex justify-between gap-3 pt-2.5 border-t border-slate-100">
                    <dt className="font-medium text-slate-700">
                      Estimated total
                    </dt>
                    <dd className="font-mono tabular-nums font-semibold text-slate-900">
                      {formatNpr(
                        selectedServices.length > 0 ? totals.priceNpr : 0,
                      )}
                    </dd>
                  </div>
                  {selectedServices.length > 0 ? (
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Estimated duration</dt>
                      <dd className="font-mono tabular-nums text-slate-700">
                        {totals.durationMinutes} min
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </aside>
            </div>
          </div>
        )}

        {/* Portfolio Gallery & Client Reviews */}
        <section className="mt-12 pt-8 border-t border-slate-200 space-y-8">
          {portfolio.length > 0 ? (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Our work & portfolio
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {portfolio.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-slate-200 bg-white overflow-hidden"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-3">
                      <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                      {item.category ? (
                        <p className="text-[11px] text-slate-500">{item.category}</p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Client reviews ({reviews.length})
                </h2>
                {reviews.length > 0 ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {averageRating.toFixed(1)} / 5
                  </span>
                ) : null}
              </div>
              {reviews.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No reviews yet. Be the first to share your experience!
                </p>
              ) : (
                <div className="space-y-3">
                  {reviews.slice(0, 6).map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-lg border border-slate-200 bg-white p-4 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-900">
                          {rev.customerName}
                        </p>
                        <span className="text-xs text-amber-600 font-medium">
                          {"★".repeat(rev.rating)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form
              id="review-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!slug || !revName.trim()) return;
                setRevSaving(true);
                setError(null);
                try {
                  const created = await submitPublicReview(slug, {
                    customerName: revName.trim(),
                    rating: revRating,
                    comment: revComment.trim() || undefined,
                    appointmentId: revAppointmentId || undefined,
                    customerPhone: revPhone || undefined,
                  });
                  setReviews((prev) => {
                    const next = [created, ...prev];
                    const total = next.reduce((sum, r) => sum + Number(r.rating || 0), 0);
                    setAverageRating(next.length > 0 ? total / next.length : 0);
                    return next;
                  });
                  setRevName("");
                  setRevComment("");
                  setRevSubmitted(true);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not submit review.");
                } finally {
                  setRevSaving(false);
                }
              }}
              className="rounded-lg border border-slate-200 bg-white p-5 space-y-3 self-start"
            >
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Leave a review
              </h3>
              {revSubmitted ? (
                <p className="rounded-md bg-emerald-50 px-3 py-2 text-xs font-medium text-[#0F5C4D]">
                  Thank you! Your rating has been saved.
                </p>
              ) : null}
              <InputField
                id="rev-name"
                label="Your name"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Sita Sharma"
              />
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Rating
                </label>
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Star{n === 1 ? "" : "s"}
                    </option>
                  ))}
                </select>
              </div>
              <TextareaField
                id="rev-comment"
                label="Your review (optional)"
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Share your experience (optional)..."
              />
              <Button type="submit" size="sm" disabled={revSaving}>
                {revSaving ? "Submitting..." : "Submit review"}
              </Button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
