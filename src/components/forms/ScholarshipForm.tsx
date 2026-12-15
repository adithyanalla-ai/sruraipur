"use client";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { scholarshipSchema, type ScholarshipValues } from "@/lib/schemas";
import { qualifications } from "@/config/forms";
import { programOptions } from "@/config/courses";
import { EVENTS } from "@/config/analytics";
import { submitLead, newSubmissionId } from "@/lib/submit";
import { track } from "@/lib/tracking";
import { useEnquiry } from "@/components/providers";
import { Field, describedBy } from "./Field";
import { ConsentField, FormError, Honeypot, LeadSuccess, SubmitButton } from "./shared";

export function ScholarshipForm({ idPrefix, defaultProgram = "" }: { idPrefix: string; defaultProgram?: string }) {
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

  const onSubmit = handleSubmit(async (values) => {
    if (sending.current) return;
    sending.current = true;
    setServerError(null);
    try {
      const res = await submitLead({
        intent: "scholarship",
        values: { ...values, consent: true, admissionYear: "2027" },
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

  if (done !== null) return <LeadSuccess program={done} />;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-busy={isSubmitting}
      onFocusCapture={() => {
        if (started.current) return;
        started.current = true;
        startedAt.current = Date.now();
        track(EVENTS.formStart, { intent: "scholarship" }, "form-scholarship");
      }}
      className="space-y-5"
    >
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <Field id={id("name")} label="Student name" required error={errors.fullName?.message}>
          <input id={id("name")} className="field" autoComplete="name" aria-required="true" aria-invalid={!!errors.fullName} aria-describedby={describedBy(id("name"), errors.fullName?.message)} {...register("fullName")} />
        </Field>
        <Field id={id("mobile")} label="Mobile number" required error={errors.mobile?.message}>
          <div className="flex">
            <span aria-hidden="true" className="grid min-h-[52px] place-items-center rounded-l-xl border border-r-0 border-line bg-ivory px-3 text-[15px] font-semibold text-muted">+91</span>
            <input id={id("mobile")} className="field !rounded-l-none" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" maxLength={16} aria-required="true" aria-invalid={!!errors.mobile} aria-describedby={describedBy(id("mobile"), errors.mobile?.message)} {...register("mobile")} />
          </div>
        </Field>
        <Field id={id("qual")} label="Current qualification" required error={errors.qualification?.message}>
          <select id={id("qual")} className="field" aria-required="true" aria-invalid={!!errors.qualification} aria-describedby={describedBy(id("qual"), errors.qualification?.message)} {...register("qualification")}>
            <option value="">Select qualification</option>
            {qualifications.map((q) => (
              <option key={q} value={q}>{q}</option>
            ))}
          </select>
        </Field>
        <Field id={id("pct")} label="Previous academic percentage" required error={errors.percentage?.message}>
          <input id={id("pct")} className="field" inputMode="decimal" placeholder="e.g. 78.5" aria-required="true" aria-invalid={!!errors.percentage} aria-describedby={describedBy(id("pct"), errors.percentage?.message)} {...register("percentage")} />
        </Field>
        <div className="sm:col-span-2">
          <Field id={id("program")} label="Interested program" required error={errors.program?.message}>
            <select id={id("program")} className="field" aria-required="true" aria-invalid={!!errors.program} aria-describedby={describedBy(id("program"), errors.program?.message)} {...register("program", { onChange: (e) => selectProgram(e.target.value, "scholarship-form") })}>
              <option value="">Select program</option>
              {programOptions.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      <Honeypot inputRef={hp} />
      <ConsentField id={id("consent")} register={register("consent")} error={errors.consent?.message} />
      {serverError && <FormError message={serverError} program={program} section="scholarship" />}
      <SubmitButton busy={isSubmitting} label="Check Scholarship Opportunities" />
      <p className="text-center text-xs leading-relaxed text-muted">
        Scholarship availability and eligibility are subject to university policies. Submitting this form does not guarantee a scholarship.
      </p>
    </form>
  );
}
