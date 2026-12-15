"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, AlertCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { enquirySchema, type EnquiryValues } from "@/lib/schemas";
import { indianStates, qualifications, admissionYears, consentText } from "@/config/forms";
import { programOptions } from "@/config/courses";
import { hasWhatsApp } from "@/config/contact";
import { EVENTS } from "@/config/analytics";
import { submitLead } from "@/lib/submit";
import { track } from "@/lib/tracking";
import { whatsappUrl } from "@/lib/whatsapp";
import { useEnquiry, type Intent } from "@/components/providers";
import { Field, describedBy } from "./Field";

const BUTTON_LABEL: Record<Intent, string> = {
  enquiry: "Get Admission Guidance",
  counselling: "Request Counselling Call",
  brochure: "Request Brochure",
  scholarship: "Check Scholarship Opportunities",
};

export function EnquiryForm({
  idPrefix,
  intent = "enquiry",
  defaultProgram = "",
  compact = false,
}: {
  idPrefix: string;
  intent?: Intent;
  defaultProgram?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const { selectedProgram, selectProgram } = useEnquiry();
  const startedAt = useRef(Date.now());
  const started = useRef(false);
  const hp = useRef<HTMLInputElement>(null);
  const [serverError, setServerError] = useState<{ message: string; code?: string } | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      mobile: "",
      state: "" as never,
      city: "",
      qualification: "" as never,
      program: (defaultProgram || selectedProgram || "") as never,
      admissionYear: "2027",
      preferredTime: "",
      consent: false as unknown as true, // never pre-selected
    },
  });

  // When a course is picked elsewhere on the page, mirror it into this form.
  useEffect(() => {
    if (selectedProgram && programOptions.includes(selectedProgram)) {
      setValue("program", selectedProgram as never, { shouldValidate: false });
    }
  }, [selectedProgram, setValue]);

  const program = watch("program");

  const onStart = () => {
    if (started.current) return;
    started.current = true;
    track(EVENTS.formStart, { intent }, `form-${intent}`);
  };

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const res = await submitLead(
      intent === "scholarship" ? "enquiry" : intent,
      { ...values, admissionYear: values.admissionYear },
      startedAt.current,
      hp.current?.value ?? "",
    );
    if (res.ok) {
      setDone(true);
      router.push("/thank-you");
      return;
    }
    if (res.fieldErrors) {
      for (const [k, m] of Object.entries(res.fieldErrors)) setError(k as keyof EnquiryValues, { message: m });
    }
    setServerError({ message: res.message, code: res.code });
  });

  const id = (n: string) => `${idPrefix}-${n}`;
  const busy = isSubmitting || done;

  return (
    <form onSubmit={onSubmit} onFocusCapture={onStart} noValidate aria-busy={busy} className="space-y-4">
      <div className={`grid gap-4 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2"}`}>
        <div className="sm:col-span-2">
          <Field id={id("name")} label="Student full name" error={errors.fullName?.message}>
            <input
              id={id("name")}
              className="field"
              autoComplete="name"
              placeholder="e.g. Ananya Sharma"
              aria-invalid={!!errors.fullName}
              aria-describedby={describedBy(id("name"), errors.fullName?.message)}
              {...register("fullName")}
            />
          </Field>
        </div>

        <Field id={id("mobile")} label="Mobile number" error={errors.mobile?.message}>
          <div className="flex">
            <span aria-hidden="true" className="grid place-items-center rounded-l-xl border border-r-0 border-line bg-white px-3 text-[15px] font-semibold text-muted">+91</span>
            <input
              id={id("mobile")}
              className="field !rounded-l-none"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="98765 43210"
              maxLength={16}
              aria-invalid={!!errors.mobile}
              aria-describedby={describedBy(id("mobile"), errors.mobile?.message)}
              {...register("mobile")}
            />
          </div>
        </Field>

        <Field id={id("state")} label="State" error={errors.state?.message}>
          <select id={id("state")} className="field" autoComplete="address-level1" aria-invalid={!!errors.state} aria-describedby={describedBy(id("state"), errors.state?.message)} {...register("state")}>
            <option value="">Select state</option>
            {indianStates.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>

        <Field id={id("city")} label="City or district" error={errors.city?.message}>
          <input id={id("city")} className="field" autoComplete="address-level2" placeholder="e.g. Raipur" aria-invalid={!!errors.city} aria-describedby={describedBy(id("city"), errors.city?.message)} {...register("city")} />
        </Field>

        <div className="sm:col-span-2">
          <Field id={id("qual")} label="Current educational qualification" error={errors.qualification?.message}>
            <select id={id("qual")} className="field" aria-invalid={!!errors.qualification} aria-describedby={describedBy(id("qual"), errors.qualification?.message)} {...register("qualification")}>
              <option value="">Select qualification</option>
              {qualifications.map((q) => (
                <option key={q} value={q}>{q}</option>
              ))}
            </select>
          </Field>
        </div>

        <Field id={id("program")} label="Interested program" error={errors.program?.message}>
          <select
            id={id("program")}
            className="field"
            aria-invalid={!!errors.program}
            aria-describedby={describedBy(id("program"), errors.program?.message)}
            {...register("program", { onChange: (e) => selectProgram(e.target.value, "enquiry-form") })}
          >
            <option value="">Select program</option>
            {programOptions.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </Field>

        <Field id={id("year")} label="Preferred admission year" error={errors.admissionYear?.message}>
          <select id={id("year")} className="field" {...register("admissionYear")}>
            {admissionYears.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </Field>

        {intent === "counselling" && (
          <div className="sm:col-span-2">
            <Field id={id("time")} label="Best time for a call (optional)">
              <select id={id("time")} className="field" {...register("preferredTime")}>
                <option value="">Any time</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Evening">Evening</option>
              </select>
            </Field>
          </div>
        )}
      </div>

      {/* Honeypot: invisible to people, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Company<input ref={hp} type="text" name="company" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-muted">
          <input
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-line accent-[#C92026]"
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? id("consent-err") : undefined}
            {...register("consent")}
          />
          <span>
            {consentText.replace(" I have read the Privacy Policy.", "")}{" "}
            I have read the{" "}
            <Link href="/privacy" target="_blank" className="font-semibold text-crimson underline underline-offset-2">Privacy Policy</Link>.
          </span>
        </label>
        {errors.consent && (
          <p id={id("consent-err")} role="alert" className="mt-1.5 text-[13px] font-medium text-crimson">{errors.consent.message}</p>
        )}
      </div>

      {serverError && (
        <div role="alert" className="flex gap-3 rounded-xl border border-crimson/30 bg-crimson/5 p-4 text-sm text-ink">
          <AlertCircle className="mt-0.5 shrink-0 text-crimson" size={18} />
          <div>
            <p className="font-semibold">{serverError.message}</p>
            {hasWhatsApp && (
              <a href={whatsappUrl(program)} target="_blank" rel="noopener noreferrer" onClick={() => track(EVENTS.whatsappClick, { section: "form-error", course: program })} className="mt-1 inline-block font-semibold text-crimson underline underline-offset-2">
                Message us on WhatsApp instead
              </a>
            )}
          </div>
        </div>
      )}

      <button type="submit" disabled={busy} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70 sm:text-base">
        {busy ? (
          <>
            <Loader2 className="animate-spin" size={18} aria-hidden="true" /> Submitting…
          </>
        ) : (
          BUTTON_LABEL[intent]
        )}
      </button>
      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted">
        <ShieldCheck size={14} aria-hidden="true" /> Your details are used only for your admission enquiry.
      </p>
    </form>
  );
}
