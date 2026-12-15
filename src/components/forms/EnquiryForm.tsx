"use client";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { enquirySchema, type EnquiryValues } from "@/lib/schemas";
import { indianStates, qualifications, admissionYears, preferredLanguageOptions } from "@/config/forms";
import { programOptions } from "@/config/courses";
import { EVENTS } from "@/config/analytics";
import { submitLead, newSubmissionId } from "@/lib/submit";
import { track } from "@/lib/tracking";
import { useEnquiry, type Intent } from "@/components/providers";
import { Field, describedBy } from "./Field";
import { ConsentField, FormError, Honeypot, LeadSuccess, PrivacyNote, SubmitButton } from "./shared";

const BUTTON_LABEL: Record<Intent, string> = {
  enquiry: "Get Admission Guidance",
  course: "Request Course Guidance",
  counselling: "Request Counselling Call",
  parent: "Request a Call from a Counsellor",
  brochure: "Request Brochure",
  scholarship: "Check Scholarship Opportunities",
};

export function EnquiryForm({
  idPrefix,
  intent = "enquiry",
  defaultProgram = "",
}: {
  idPrefix: string;
  intent?: Intent;
  defaultProgram?: string;
  compact?: boolean;
}) {
  const { selectedProgram, selectProgram } = useEnquiry();
  const startedAt = useRef(Date.now());
  const started = useRef(false);
  const sending = useRef(false);
  const submissionId = useRef(newSubmissionId());
  const hp = useRef<HTMLInputElement>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      mobile: "",
      email: "",
      state: "" as never,
      city: "",
      qualification: "" as never,
      program: (defaultProgram || selectedProgram || "") as never,
      admissionYear: "2027",
      preferredTime: "",
      preferredLanguage: "",
      consent: false as unknown as true, // never pre-selected
    },
  });

  // When a course is picked elsewhere on the page, mirror it into this form.
  useEffect(() => {
    if (selectedProgram && programOptions.includes(selectedProgram)) setValue("program", selectedProgram as never, { shouldValidate: false });
  }, [selectedProgram, setValue]);

  const program = watch("program");

  const onStart = () => {
    if (started.current) return;
    started.current = true;
    startedAt.current = Date.now(); // anti-bot timer runs from first interaction
    track(EVENTS.formStart, { intent }, `form-${intent}`);
  };

  const onSubmit = handleSubmit(async (values) => {
    if (sending.current) return; // duplicate-click guard
    sending.current = true;
    setServerError(null);
    try {
      const res = await submitLead({
        intent,
        values: { ...values, consent: true },
        submissionId: submissionId.current,
        startedAt: startedAt.current,
        honeypot: hp.current?.value ?? "",
      });
      if (res.ok) setDone(values.program);
      else setServerError(res.message);
    } finally {
      sending.current = false;
    }
  });

  const id = (n: string) => `${idPrefix}-${n}`;
  if (done !== null) return <LeadSuccess program={done} />;

  return (
    <form onSubmit={onSubmit} onFocusCapture={onStart} noValidate aria-busy={isSubmitting} className="space-y-5">
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field id={id("name")} label="Student full name" required error={errors.fullName?.message}>
            <input id={id("name")} className="field" autoComplete="name" placeholder="e.g. Ananya Sharma" aria-required="true" aria-invalid={!!errors.fullName} aria-describedby={describedBy(id("name"), errors.fullName?.message)} {...register("fullName")} />
          </Field>
        </div>

        <Field id={id("mobile")} label="Mobile number" required error={errors.mobile?.message}>
          <div className="flex">
            <span aria-hidden="true" className="grid min-h-[52px] place-items-center rounded-l-xl border border-r-0 border-line bg-ivory px-3 text-[15px] font-semibold text-muted">+91</span>
            <input id={id("mobile")} className="field !rounded-l-none" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" maxLength={16} aria-required="true" aria-invalid={!!errors.mobile} aria-describedby={describedBy(id("mobile"), errors.mobile?.message)} {...register("mobile")} />
          </div>
        </Field>

        <Field id={id("email")} label="Email" optional error={errors.email?.message}>
          <input id={id("email")} className="field" type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" aria-invalid={!!errors.email} aria-describedby={describedBy(id("email"), errors.email?.message)} {...register("email")} />
        </Field>

        <Field id={id("state")} label="State" required error={errors.state?.message}>
          <select id={id("state")} className="field" autoComplete="address-level1" aria-required="true" aria-invalid={!!errors.state} aria-describedby={describedBy(id("state"), errors.state?.message)} {...register("state")}>
            <option value="">Select state</option>
            {indianStates.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>

        <Field id={id("city")} label="City or district" required error={errors.city?.message}>
          <input id={id("city")} className="field" autoComplete="address-level2" placeholder="e.g. Raipur" aria-required="true" aria-invalid={!!errors.city} aria-describedby={describedBy(id("city"), errors.city?.message)} {...register("city")} />
        </Field>

        <div className="sm:col-span-2">
          <Field id={id("qual")} label="Current educational qualification" required error={errors.qualification?.message}>
            <select id={id("qual")} className="field" aria-required="true" aria-invalid={!!errors.qualification} aria-describedby={describedBy(id("qual"), errors.qualification?.message)} {...register("qualification")}>
              <option value="">Select qualification</option>
              {qualifications.map((q) => (
                <option key={q} value={q}>{q}</option>
              ))}
            </select>
          </Field>
        </div>

        <Field id={id("program")} label="Interested program" required error={errors.program?.message}>
          <select
            id={id("program")}
            className="field"
            aria-required="true"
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

        <Field id={id("year")} label="Preferred admission year" required error={errors.admissionYear?.message}>
          <select id={id("year")} className="field" {...register("admissionYear")}>
            {admissionYears.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </Field>

        <Field id={id("lang")} label="Preferred call language" optional>
          <select id={id("lang")} className="field" {...register("preferredLanguage")}>
            <option value="">No preference</option>
            {preferredLanguageOptions.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </Field>

        {(intent === "counselling" || intent === "parent") && (
          <Field id={id("time")} label="Best time for a call" optional>
            <select id={id("time")} className="field" {...register("preferredTime")}>
              <option value="">Any time</option>
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Evening">Evening</option>
            </select>
          </Field>
        )}
      </div>

      <Honeypot inputRef={hp} />
      <ConsentField id={id("consent")} register={register("consent")} error={errors.consent?.message} />
      {serverError && <FormError message={serverError} program={program} section="enquiry" />}
      <SubmitButton busy={isSubmitting} label={BUTTON_LABEL[intent]} />
      <PrivacyNote />
    </form>
  );
}
