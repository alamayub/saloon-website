import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { PublicFooter } from "../components/layout/PublicFooter.tsx";
import { PublicHeader } from "../components/layout/PublicHeader.tsx";
import { Button } from "../components/ui/Button.tsx";
import { InputField, TextareaField } from "../components/ui/Field.tsx";
import { Select } from "../components/ui/Select.tsx";
import {
  fetchPublicBusinessTypes,
  submitContactInquiry,
} from "../lib/publicApi.ts";
import type { PublicBusinessType } from "../lib/types.ts";

const FALLBACK_TYPES: PublicBusinessType[] = [
  { id: "salon", name: "Hair Salon" },
  { id: "spa", name: "Day Spa & Massage" },
  { id: "beauty_parlour", name: "Beauty Parlour" },
  { id: "dental", name: "Dental Clinic" },
  { id: "clinic", name: "Health & Wellness Clinic" },
  { id: "other", name: "Other Service Business" },
];

export function ContactPage() {
  const [businessTypes, setBusinessTypes] =
    useState<PublicBusinessType[]>(FALLBACK_TYPES);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+977 ");
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublicBusinessTypes()
      .then((list) => {
        if (active && list.length > 0) setBusinessTypes(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError("Please fill in your name, phone number, and message.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitContactInquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        businessName: businessName.trim() || undefined,
        businessType: businessType || undefined,
        subject: subject.trim() || undefined,
        message: message.trim(),
        website,
      });
      setSubmittedId(res.id);
      setName("");
      setPhone("+977 ");
      setEmail("");
      setBusinessName("");
      setBusinessType("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send your inquiry. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 flex flex-col">
      <PublicHeader />

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-16 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#0F5C4D]">
            Contact us · Birgunj, Nepal
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-900">
            Talk with our team
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Questions about onboarding, multi-branch pricing, WhatsApp Business
            setup, or custom plans for your clinic or studio? Send us a message
            and we will respond promptly.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {submittedId ? (
              <div className="rounded-xl border border-emerald-200 bg-white p-8 space-y-4">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-[#0F5C4D]">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h2 className="font-display text-xl font-semibold text-slate-900">
                  Inquiry received
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Thank you for reaching out. Our team has logged your request
                  (reference{" "}
                  <span className="font-mono font-medium text-slate-900">
                    {submittedId}
                  </span>
                  ) and will contact you on your phone or email shortly.
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setSubmittedId(null)}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
              >
                {error ? (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
                  >
                    {error}
                  </div>
                ) : null}

                {/* Honeypot anti-spam field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <InputField
                    id="contact-name"
                    label="Full name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Shrestha"
                  />
                  <InputField
                    id="contact-phone"
                    label="Phone / WhatsApp"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+977 98XXXXXXXX"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <InputField
                    id="contact-email"
                    label="Email (optional)"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                  <InputField
                    id="contact-business"
                    label="Business name (optional)"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Himalayan Dental & Wellness"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-type"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Business type (optional)
                    </label>
                    <Select
                      id="contact-type"
                      value={businessType}
                      onValueChange={setBusinessType}
                      placeholder="Select business type"
                      options={[
                        { value: "", label: "Select business type" },
                        ...businessTypes.map((bt) => ({
                          value: bt.name,
                          label: bt.name,
                        })),
                      ]}
                    />
                  </div>
                  <InputField
                    id="contact-subject"
                    label="Subject (optional)"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Demo request / Custom plan"
                  />
                </div>

                <TextareaField
                  id="contact-message"
                  label="Message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your branches, team size, or how we can help..."
                />

                <div className="pt-1 flex items-center justify-end">
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Sending..." : "Send message"}
                  </Button>
                </div>
              </form>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Direct support channels
              </h2>
              <dl className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#0F5C4D] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Phone
                    </dt>
                    <dd className="font-mono text-slate-900">
                      +977 9809167106
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#0F5C4D] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Email
                    </dt>
                    <dd className="text-slate-900">
                      support@sajhasalon.com.np
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#0F5C4D] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Location
                    </dt>
                    <dd className="text-slate-900">Birgunj, Nepal</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#0F5C4D] shrink-0 mt-0.5" />
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Hours
                    </dt>
                    <dd className="text-slate-900">
                      Sunday – Friday, 9:00 AM – 6:00 PM NPT
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
