"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { scholarshipSchema, type ScholarshipValues } from "@/lib/schemas";
import { qualifications, consentText } from "@/config/forms";
import { programOptions } from "@/config/courses";
import { hasWhatsApp } from "@/config/contact";
import { EVENTS } from "@/config/analytics";
import { submitLead } from "@/lib/submit";
import { track } from "@/lib/tracking";
import { whatsappUrl } from "@/lib/whatsapp";
import { useEnquiry } from "@/components/providers";
import { Field, describedBy } from "./Field";

export function ScholarshipForm({ idPrefix, defaultProgram = "" }: { idPrefix: string; defaultProgram?: string }) {
  const router = useRouter();
  const { selectedProgram, selectProgram } = useEnquiry();
  const startedAt = useRef(Date.now());
  const started = useRef(false);
  const hp = useRef<HTMLInputElement>(null);
  const [serverError, setServerError] = useState<{ message: string } | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ScholarshipValues>({
    resolver: zodResolver(scholarshipSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      mobile: "",
      qualification: "" as never,
      percentage: "",
      program: (defaultProgram || selectedProgram || "") as never,
      consent: false as unknown as true,
    },
  });

  useEffect(() => {
    if (selectedProgram && programOptions.includes(selectedProgram)) setValue("program", selectedProgram as never);
  }, [selectedProgram, setValue]);

  const program = watch("program");
  const id = (n: string) => `${idPrefix}-${n}`;
  const busy = isSubmitting || done;

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const res = await submitLead("scholarship", { ...values }, startedAt.current, hp.current?.value ?? "");
    if (res.ok) {
      setDone(true);
      router.push("/thank-you");
      return;
    }
    if (res.fieldErrors) for (const [k, m] of Object.entries(res.fieldErrors)) setError(k as keyof ScholarshipValues, { message: m });
    setServerError({ message: res.message });
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-busy={busy}
      onFocusCapture={() => {
        if (started.current) return;
        started.current = true;
        track(EVENTS.formStart, { intent: "scholarship" }, "form-scholarship");
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={id("name")} label="Student name" error={errors.fullName?.message}>
          <input id={id("name")} className="field" autoComplete="name" aria-invalid={!!errors.fullName} aria-describedby={describedBy(id("name"), errors.fullName?.message)} {...register("fullName")} />
        </Field>
        <Field id={id("mobile")} label="Contact number" error={errors.mobile?.message}>
          <div className="flex">
            <span aria-hidden="true" className="grid place-items-center rounded-l-xl border border-r-0 border-line bg-white px-3 text-[15px] font-semibold text-muted">+91</span>
            <input id={id("mobile")} className="field !rounded-l-none" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" maxLength={16} aria-invalid={!!errors.mobile} aria-describedby={describedBy(id("mobile"), errors.mobile?.message)} {...register("mobile")} />
          </div>
        </Field>
        <Field id={id("qual")} label="Current qualification" error={errors.qualification?.message}>
          <select id={id("qual")} className="field" aria-invalid={!!errors.qualification} aria-describedby={describedBy(id("qual"), errors.qualification?.message)} {...register("qualification")}>
            <option value="">Select qualification</option>
            {qualifications.map((q) => (
              <option key={q} value={q}>{q}</option>
            ))}
          </select>
        </Field>
        <Field id={id("pct")} label="Previous academic percentage" error={errors.percentage?.message}>
          <input id={id("pct")} className="field" inputMode="decimal" placeholder="e.g. 78.5" aria-invalid={!!errors.percentage} aria-describedby={describedBy(id("pct"), errors.percentage?.message)} {...register("percentage")} />
        </Field>
        <div className="sm:col-span-2">
          <Field id={id("program")} label="Interested program" error={errors.program?.message}>
            <select id={id("program")} className="field" aria-invalid={!!errors.program} aria-describedby={describedBy(id("program"), errors.program?.message)} {...register("program", { onChange: (e) => selectProgram(e.target.value, "scholarship-form") })}>
              <option value="">Select program</option>
              {programOptions.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Company<input ref={hp} type="text" name="company" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-muted">
          <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#C92026]" aria-invalid={!!errors.consent} {...register("consent")} />
          <span>
            {consentText.replace(" I have read the Privacy Policy.", "")} I have read the{" "}
            <Link href="/privacy" target="_blank" className="font-semibold text-crimson underline underline-offset-2">Privacy Policy</Link>.
          </span>
        </label>
        {errors.consent && <p role="alert" className="mt-1.5 text-[13px] font-medium text-crimson">{errors.consent.message}</p>}
      </div>

      {serverError && (
        <div role="alert" className="flex gap-3 rounded-xl border border-crimson/30 bg-crimson/5 p-4 text-sm">
          <AlertCircle className="mt-0.5 shrink-0 text-crimson" size={18} />
          <div>
            <p className="font-semibold">{serverError.message}</p>
            {hasWhatsApp && (
              <a href={whatsappUrl(program)} target="_blank" rel="noopener noreferrer" onClick={() => track(EVENTS.whatsappClick, { section: "scholarship-error" })} className="mt-1 inline-block font-semibold text-crimson underline underline-offset-2">
                Message us on WhatsApp instead
              </a>
            )}
          </div>
        </div>
      )}

      <button type="submit" disabled={busy} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70">
        {busy ? (<><Loader2 className="animate-spin" size={18} aria-hidden="true" /> Submitting…</>) : "Check Scholarship Opportunities"}
      </button>
      <p className="text-center text-xs leading-relaxed text-muted">
        Scholarship availability and eligibility are subject to university policies. Submitting this form does not guarantee a scholarship.
      </p>
    </form>
  );
}
